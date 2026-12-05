use axum::{
    body::Body,
    extract::{ConnectInfo, Path, Query, State},
    http::{HeaderMap, HeaderValue, Method, Request, StatusCode},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use dashmap::DashMap;
use jsonwebtoken::{decode, Algorithm, DecodingKey, Validation};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::{postgres::PgPoolOptions, PgPool, Row};
use std::{
    net::SocketAddr,
    sync::Arc,
    time::{Duration, Instant},
};
use subtle::ConstantTimeEq;
use tower_http::{
    compression::CompressionLayer,
    cors::CorsLayer,
    limit::RequestBodyLimitLayer,
    timeout::TimeoutLayer,
};
use tracing::{error, info};

#[derive(Clone)]
struct AppState {
    db: PgPool,
    cache: Arc<DashMap<String, (Instant, Value)>>,
    rate_limits: Arc<DashMap<String, (Instant, u32)>>,
    internal_secret: String,
    jwt_secret: String,
}

#[derive(Deserialize)]
struct SectionsQuery {
    tab: Option<String>,
    lang: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ProductFilterQuery {
    category_id: Option<String>,
    query: Option<String>,
    min_price: Option<i64>,
    max_price: Option<i64>,
    is_combo_only: Option<bool>,
    sort: Option<String>,
    page: Option<i64>,
    limit: Option<i64>,
}

#[derive(Deserialize)]
struct RelatedQuery {
    #[serde(rename = "categoryId")]
    category_id: Option<String>,
}

#[derive(Deserialize)]
struct PageQuery {
    page: Option<i64>,
}

#[derive(Deserialize)]
struct JwtClaims {
    sub: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CheckoutBody {
    address_id: String,
    shipping_id: String,
    payment_method: Option<String>,
    coupon_code: Option<String>,
    idempotency_key: String,
    items: Value,
}

#[derive(Serialize)]
struct ErrorResp {
    error: String,
}

fn cache_get(state: &AppState, key: &str, ttl_secs: u64) -> Option<Value> {
    if let Some(entry) = state.cache.get(key) {
        if entry.0.elapsed() < Duration::from_secs(ttl_secs) {
            return Some(entry.1.clone());
        }
    }
    None
}

fn cache_set(state: &AppState, key: String, val: Value) {
    if state.cache.len() > 2000 {
        state.cache.clear();
    }
    state.cache.insert(key, (Instant::now(), val));
}

async fn security_and_rate_limit(
    State(state): State<AppState>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    req: Request<Body>,
    next: Next,
) -> Result<Response, StatusCode> {
    if req.uri().path() == "/health" {
        return Ok(next.run(req).await);
    }

    if !state.internal_secret.is_empty() {
        let provided = req
            .headers()
            .get("x-internal-secret")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let ok = provided.len() == state.internal_secret.len()
            && bool::from(provided.as_bytes().ct_eq(state.internal_secret.as_bytes()));
        if !ok {
            return Err(StatusCode::UNAUTHORIZED);
        }
    }

    // Bounded Per-IP Sliding Window Rate Limit (prevents OOM under 1B-scale DDoS)
    if state.rate_limits.len() > 50_000 {
        state.rate_limits.retain(|_, v| v.0.elapsed() <= Duration::from_secs(60));
        if state.rate_limits.len() > 80_000 {
            state.rate_limits.clear();
        }
    }

    let ip = req
        .headers()
        .get("cf-connecting-ip")
        .or_else(|| req.headers().get("x-real-ip"))
        .and_then(|v| v.to_str().ok())
        .map(|s| s.to_string())
        .unwrap_or_else(|| addr.ip().to_string());

    let mut entry = state.rate_limits.entry(ip).or_insert((Instant::now(), 0));
    if entry.0.elapsed() > Duration::from_secs(60) {
        *entry = (Instant::now(), 1);
    } else {
        entry.1 += 1;
        if entry.1 > 180 {
            return Err(StatusCode::TOO_MANY_REQUESTS);
        }
    }

    Ok(next.run(req).await)
}

async fn health(State(state): State<AppState>) -> impl IntoResponse {
    match sqlx::query("SELECT 1").execute(&state.db).await {
        Ok(_) => (StatusCode::OK, Json(json!({ "status": "ok", "engine": "rust-axum" }))),
        Err(_) => (StatusCode::SERVICE_UNAVAILABLE, Json(json!({ "status": "db_error" }))),
    }
}

async fn get_tabs(State(state): State<AppState>) -> impl IntoResponse {
    if let Some(cached) = cache_get(&state, "mall_tabs", 60) {
        return (StatusCode::OK, Json(cached)).into_response();
    }
    let rows = sqlx::query(
        "SELECT slug AS id, slug, title, sort_order FROM public.mall_tabs WHERE active = true ORDER BY sort_order ASC",
    )
    .fetch_all(&state.db)
    .await;

    match rows {
        Ok(list) => {
            let out: Vec<Value> = list
                .into_iter()
                .map(|r| {
                    json!({
                        "id": r.get::<String, _>("id"),
                        "slug": r.get::<String, _>("slug"),
                        "title": r.get::<String, _>("title"),
                        "sortOrder": r.try_get::<i32, _>("sort_order").unwrap_or(0)
                    })
                })
                .collect();
            let val = Value::Array(out);
            cache_set(&state, "mall_tabs".into(), val.clone());
            (StatusCode::OK, Json(val)).into_response()
        }
        Err(e) => {
            error!("get_tabs error: {e}");
            (StatusCode::INTERNAL_SERVER_ERROR, Json(ErrorResp { error: "failed".into() })).into_response()
        }
    }
}

async fn get_sections(
    State(state): State<AppState>,
    Query(q): Query<SectionsQuery>,
) -> impl IntoResponse {
    let tab = q.tab.unwrap_or_else(|| "all".into());
    let lang = q.lang.unwrap_or_else(|| "en".into());
    let key = format!("sections:{tab}:{lang}");
    if let Some(cached) = cache_get(&state, &key, 30) {
        return (StatusCode::OK, Json(cached)).into_response();
    }

    let res = sqlx::query("SELECT public.get_mall_sections_json($1, $2) AS payload")
        .bind(&tab)
        .bind(&lang)
        .fetch_optional(&state.db)
        .await;

    match res {
        Ok(Some(row)) => {
            let val: Value = row.try_get("payload").unwrap_or_else(|_| json!([]));
            cache_set(&state, key, val.clone());
            (StatusCode::OK, Json(val)).into_response()
        }
        Ok(None) => (StatusCode::OK, Json(json!([]))).into_response(),
        Err(e) => {
            error!("get_sections fallback error: {e}");
            (StatusCode::OK, Json(json!([]))).into_response()
        }
    }
}

async fn list_products(
    State(state): State<AppState>,
    Query(q): Query<ProductFilterQuery>,
) -> impl IntoResponse {
    let limit = q.limit.unwrap_or(24).clamp(1, 60);
    let page = q.page.unwrap_or(0).max(0);
    let offset = page * limit;
    let search = q.query.as_deref().map(|s| format!("%{}%", s.trim()));
    let order_sql = match q.sort.as_deref() {
        Some("price_low") => "price ASC",
        Some("price_high") => "price DESC",
        Some("popular") => "sold_count DESC NULLS LAST",
        _ => "created_at DESC",
    };

    let sql = format!(
        "SELECT id::text, title, image_url, price::bigint, old_price::bigint, rating::float8,
                sold_count::bigint, review_count::bigint, coalesce(is_combo, false) AS is_combo,
                combo_target, category_id::text, vendor_id::text, stock::int
         FROM public.mall_products
         WHERE active = true
           AND ($1::text IS NULL OR category_id::text = $1)
           AND ($2::text IS NULL OR title ILIKE $2)
           AND ($3::bigint IS NULL OR price >= $3)
           AND ($4::bigint IS NULL OR price <= $4)
           AND ($5::bool IS NOT TRUE OR coalesce(is_combo, false) = true)
         ORDER BY {order_sql}
         LIMIT $6 OFFSET $7"
    );

    let rows = sqlx::query(&sql)
        .bind(q.category_id.as_deref())
        .bind(search.as_deref())
        .bind(q.min_price)
        .bind(q.max_price)
        .bind(q.is_combo_only.unwrap_or(false))
        .bind(limit)
        .bind(offset)
        .fetch_all(&state.db)
        .await;

    match rows {
        Ok(list) => {
            let items: Vec<Value> = list
                .into_iter()
                .map(|r| {
                    let price = r.try_get::<i64, _>("price").unwrap_or(0);
                    let old_price = r.try_get::<Option<i64>, _>("old_price").unwrap_or(None);
                    let disc = old_price
                        .filter(|&op| op > price && op > 0)
                        .map(|op| ((op - price) * 100) / op);
                    json!({
                        "id": r.get::<String, _>("id"),
                        "title": r.get::<String, _>("title"),
                        "imageUrl": r.try_get::<Option<String>, _>("image_url").unwrap_or(None),
                        "price": price,
                        "oldPrice": old_price,
                        "discountPercent": disc,
                        "rating": r.try_get::<Option<f64>, _>("rating").unwrap_or(None),
                        "soldCount": r.try_get::<Option<i64>, _>("sold_count").unwrap_or(None),
                        "reviewCount": r.try_get::<Option<i64>, _>("review_count").unwrap_or(None),
                        "isCombo": r.try_get::<bool, _>("is_combo").unwrap_or(false),
                        "comboTarget": r.try_get::<Option<String>, _>("combo_target").unwrap_or(None),
                        "comboItems": [],
                        "categoryId": r.try_get::<Option<String>, _>("category_id").unwrap_or(None),
                        "vendorId": r.try_get::<Option<String>, _>("vendor_id").unwrap_or(None),
                        "stock": r.try_get::<Option<i32>, _>("stock").unwrap_or(None)
                    })
                })
                .collect();
            (StatusCode::OK, Json(Value::Array(items))).into_response()
        }
        Err(e) => {
            error!("list_products error: {e}");
            (StatusCode::INTERNAL_SERVER_ERROR, Json(ErrorResp { error: "failed".into() })).into_response()
        }
    }
}

async fn get_product_detail(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> impl IntoResponse {
    let prod = sqlx::query(
        "SELECT id::text, title, image_url, price::bigint, old_price::bigint, rating::float8,
                sold_count::bigint, review_count::bigint, coalesce(is_combo, false) AS is_combo,
                combo_target, category_id::text, vendor_id::text, description, stock::int
         FROM public.mall_products WHERE id::text = $1 AND active = true LIMIT 1",
    )
    .bind(&id)
    .fetch_optional(&state.db)
    .await;

    let row = match prod {
        Ok(Some(r)) => r,
        Ok(None) => return (StatusCode::OK, Json(Value::Null)).into_response(),
        Err(e) => {
            error!("get_product_detail error: {e}");
            return (StatusCode::INTERNAL_SERVER_ERROR, Json(ErrorResp { error: "failed".into() })).into_response();
        }
    };

    let imgs = sqlx::query(
        "SELECT id::text, url, coalesce(sort_order, 0)::int AS sort_order FROM public.mall_product_images WHERE product_id::text = $1 ORDER BY sort_order ASC",
    )
    .bind(&id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let vars = sqlx::query(
        "SELECT id::text, product_id::text, size, color, sku, price::bigint, stock::int FROM public.mall_product_variants WHERE product_id::text = $1",
    )
    .bind(&id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let price = row.try_get::<i64, _>("price").unwrap_or(0);
    let old_price = row.try_get::<Option<i64>, _>("old_price").unwrap_or(None);

    let detail = json!({
        "product": {
            "id": row.get::<String, _>("id"),
            "title": row.get::<String, _>("title"),
            "imageUrl": row.try_get::<Option<String>, _>("image_url").unwrap_or(None),
            "price": price,
            "oldPrice": old_price,
            "discountPercent": old_price.filter(|&op| op > price && op > 0).map(|op| ((op - price) * 100) / op),
            "rating": row.try_get::<Option<f64>, _>("rating").unwrap_or(None),
            "soldCount": row.try_get::<Option<i64>, _>("sold_count").unwrap_or(None),
            "reviewCount": row.try_get::<Option<i64>, _>("review_count").unwrap_or(None),
            "isCombo": row.try_get::<bool, _>("is_combo").unwrap_or(false),
            "comboTarget": row.try_get::<Option<String>, _>("combo_target").unwrap_or(None),
            "comboItems": [],
            "categoryId": row.try_get::<Option<String>, _>("category_id").unwrap_or(None),
            "vendorId": row.try_get::<Option<String>, _>("vendor_id").unwrap_or(None),
            "description": row.try_get::<Option<String>, _>("description").unwrap_or(None),
            "stock": row.try_get::<Option<i32>, _>("stock").unwrap_or(None)
        },
        "images": imgs.into_iter().map(|i| json!({
            "id": i.get::<String, _>("id"),
            "url": i.get::<String, _>("url"),
            "sortOrder": i.try_get::<i32, _>("sort_order").unwrap_or(0)
        })).collect::<Vec<_>>(),
        "variants": vars.into_iter().map(|v| json!({
            "id": v.get::<String, _>("id"),
            "productId": v.get::<String, _>("product_id"),
            "size": v.try_get::<Option<String>, _>("size").unwrap_or(None),
            "color": v.try_get::<Option<String>, _>("color").unwrap_or(None),
            "sku": v.try_get::<Option<String>, _>("sku").unwrap_or(None),
            "price": v.try_get::<i64, _>("price").unwrap_or(price),
            "stock": v.try_get::<i32, _>("stock").unwrap_or(0)
        })).collect::<Vec<_>>()
    });

    (StatusCode::OK, Json(detail)).into_response()
}

async fn get_related(
    State(state): State<AppState>,
    Path(exclude_id): Path<String>,
    Query(q): Query<RelatedQuery>,
) -> impl IntoResponse {
    let cat = q.category_id.unwrap_or_default();
    let rows = sqlx::query(
        "SELECT id::text, title, image_url, price::bigint, old_price::bigint, coalesce(is_combo, false) AS is_combo
         FROM public.mall_products WHERE active = true AND category_id::text = $1 AND id::text <> $2 LIMIT 12",
    )
    .bind(&cat)
    .bind(&exclude_id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let items: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            json!({
                "id": r.get::<String, _>("id"),
                "title": r.get::<String, _>("title"),
                "imageUrl": r.try_get::<Option<String>, _>("image_url").unwrap_or(None),
                "price": r.try_get::<i64, _>("price").unwrap_or(0),
                "oldPrice": r.try_get::<Option<i64>, _>("old_price").unwrap_or(None),
                "discountPercent": null,
                "rating": null,
                "soldCount": null,
                "reviewCount": null,
                "isCombo": r.try_get::<bool, _>("is_combo").unwrap_or(false),
                "comboTarget": null,
                "comboItems": []
            })
        })
        .collect();
    (StatusCode::OK, Json(Value::Array(items))).into_response()
}

async fn get_reviews(
    State(state): State<AppState>,
    Path(product_id): Path<String>,
    Query(q): Query<PageQuery>,
) -> impl IntoResponse {
    let offset = q.page.unwrap_or(0).max(0) * 20;
    let rows = sqlx::query(
        "SELECT id::text, product_id::text, user_name, user_avatar_url, rating::int, comment,
                coalesce(to_jsonb(image_urls), '[]'::jsonb) AS image_urls,
                fit_feedback, coalesce(helpful_count, 0)::int AS helpful_count,
                coalesce(is_verified_purchase, false) AS is_verified_purchase,
                created_at::text
         FROM public.mall_reviews WHERE product_id::text = $1 ORDER BY created_at DESC LIMIT 20 OFFSET $2",
    )
    .bind(&product_id)
    .bind(offset)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let items: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            json!({
                "id": r.get::<String, _>("id"),
                "productId": r.get::<String, _>("product_id"),
                "userName": r.try_get::<Option<String>, _>("user_name").unwrap_or(None).unwrap_or_else(|| "Customer".into()),
                "userAvatarUrl": r.try_get::<Option<String>, _>("user_avatar_url").unwrap_or(None),
                "rating": r.try_get::<i32, _>("rating").unwrap_or(5),
                "comment": r.try_get::<Option<String>, _>("comment").unwrap_or(None).unwrap_or_default(),
                "imageUrls": r.try_get::<Value, _>("image_urls").unwrap_or_else(|_| json!([])),
                "fitFeedback": r.try_get::<Option<String>, _>("fit_feedback").unwrap_or(None),
                "helpfulCount": r.try_get::<i32, _>("helpful_count").unwrap_or(0),
                "isVerifiedPurchase": r.try_get::<bool, _>("is_verified_purchase").unwrap_or(false),
                "createdAt": r.try_get::<Option<String>, _>("created_at").unwrap_or(None)
            })
        })
        .collect();
    (StatusCode::OK, Json(Value::Array(items))).into_response()
}

async fn get_fit_summary(
    State(state): State<AppState>,
    Path(product_id): Path<String>,
) -> impl IntoResponse {
    let key = format!("fit:{product_id}");
    if let Some(cached) = cache_get(&state, &key, 15) {
        return (StatusCode::OK, Json(cached)).into_response();
    }
    let res = sqlx::query("SELECT public.product_fit_summary($1) AS payload")
        .bind(&product_id)
        .fetch_optional(&state.db)
        .await;
    let val = match res {
        Ok(Some(row)) => row.try_get::<Value, _>("payload").unwrap_or_else(|_| json!({})),
        _ => json!({ "small": 0, "true_to_size": 0, "large": 0, "total_fit": 0, "with_photos": 0 }),
    };
    cache_set(&state, key, val.clone());
    (StatusCode::OK, Json(val)).into_response()
}

async fn get_questions(
    State(state): State<AppState>,
    Path(product_id): Path<String>,
) -> impl IntoResponse {
    let rows = sqlx::query(
        "SELECT id::text, product_id, asker_name, question, answer, answered_at::text, created_at::text
         FROM public.mall_product_questions
         WHERE product_id = $1
         ORDER BY (answer IS NOT NULL) DESC, created_at DESC
         LIMIT 25",
    )
    .bind(&product_id)
    .fetch_all(&state.db)
    .await
    .unwrap_or_default();

    let items: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            json!({
                "id": r.get::<String, _>("id"),
                "productId": r.get::<String, _>("product_id"),
                "askerName": r.get::<String, _>("asker_name"),
                "question": r.get::<String, _>("question"),
                "answer": r.try_get::<Option<String>, _>("answer").unwrap_or(None),
                "answeredAt": r.try_get::<Option<String>, _>("answered_at").unwrap_or(None),
                "createdAt": r.try_get::<Option<String>, _>("created_at").unwrap_or(None)
            })
        })
        .collect();
    (StatusCode::OK, Json(Value::Array(items))).into_response()
}

async fn get_flash_sale(State(state): State<AppState>) -> impl IntoResponse {
    if let Some(cached) = cache_get(&state, "flash_sale", 20) {
        return (StatusCode::OK, Json(cached)).into_response();
    }
    let sale = sqlx::query(
        "SELECT id::text, title, ends_at::text FROM public.mall_flash_sales WHERE active = true AND ends_at > now() ORDER BY ends_at ASC LIMIT 1",
    )
    .fetch_optional(&state.db)
    .await
    .ok()
    .flatten();

    let val = if let Some(s) = sale {
        let sid: String = s.get("id");
        let prods = sqlx::query(
            "SELECT p.id::text, p.title, p.image_url, p.price::bigint, p.old_price::bigint, p.rating::float8, p.sold_count::bigint, coalesce(p.is_combo, false) AS is_combo
             FROM public.mall_flash_sale_items fsi
             JOIN public.mall_products p ON p.id::text = fsi.product_id::text
             WHERE fsi.flash_sale_id::text = $1 AND p.active = true",
        )
        .bind(&sid)
        .fetch_all(&state.db)
        .await
        .unwrap_or_default();

        let items: Vec<Value> = prods.into_iter().map(|r| {
            let price = r.try_get::<i64, _>("price").unwrap_or(0);
            let old_price = r.try_get::<Option<i64>, _>("old_price").unwrap_or(None);
            json!({
                "id": r.get::<String, _>("id"),
                "title": r.get::<String, _>("title"),
                "imageUrl": r.try_get::<Option<String>, _>("image_url").unwrap_or(None),
                "price": price,
                "oldPrice": old_price,
                "discountPercent": old_price.filter(|&op| op > price && op > 0).map(|op| ((op - price) * 100) / op),
                "rating": r.try_get::<Option<f64>, _>("rating").unwrap_or(None),
                "soldCount": r.try_get::<Option<i64>, _>("sold_count").unwrap_or(None),
                "isCombo": r.try_get::<bool, _>("is_combo").unwrap_or(false),
                "comboItems": []
            })
        }).collect();

        json!({
            "id": sid,
            "title": s.get::<String, _>("title"),
            "endsAt": s.get::<String, _>("ends_at"),
            "products": items
        })
    } else {
        json!(null)
    };

    cache_set(&state, "flash_sale".into(), val.clone());
    (StatusCode::OK, Json(val)).into_response()
}

async fn post_checkout(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(body): Json<CheckoutBody>,
) -> impl IntoResponse {
    let bearer = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.strip_prefix("Bearer "))
        .unwrap_or("");
    if bearer.is_empty() || state.jwt_secret.is_empty() {
        return (StatusCode::UNAUTHORIZED, Json(ErrorResp { error: "unauthorized".into() })).into_response();
    }

    let mut validation = Validation::new(Algorithm::HS256);
    validation.validate_aud = false;
    let claims = match decode::<JwtClaims>(
        bearer,
        &DecodingKey::from_secret(state.jwt_secret.as_bytes()),
        &validation,
    ) {
        Ok(t) => t.claims,
        Err(_) => return (StatusCode::UNAUTHORIZED, Json(ErrorResp { error: "invalid_token".into() })).into_response(),
    };

    let mut tx = match state.db.begin().await {
        Ok(t) => t,
        Err(_) => return (StatusCode::INTERNAL_SERVER_ERROR, Json(ErrorResp { error: "tx_failed".into() })).into_response(),
    };

    let _ = sqlx::query("SELECT set_config('request.jwt.claim.sub', $1, true)")
        .bind(&claims.sub)
        .execute(&mut *tx)
        .await;

    let res = sqlx::query(
        "SELECT public.place_order($1::uuid, $2, $3, $4, $5::jsonb, $6)::text AS order_id",
    )
    .bind(&body.address_id)
    .bind(&body.shipping_id)
    .bind(body.payment_method.as_deref().unwrap_or("cod"))
    .bind(&body.idempotency_key)
    .bind(&body.items)
    .bind(body.coupon_code.as_deref())
    .fetch_one(&mut *tx)
    .await;

    match res {
        Ok(row) => {
            if tx.commit().await.is_err() {
                return (StatusCode::INTERNAL_SERVER_ERROR, Json(ErrorResp { error: "commit_failed".into() })).into_response();
            }
            let oid: String = row.get("order_id");
            (StatusCode::OK, Json(json!({ "orderId": oid }))).into_response()
        }
        Err(e) => {
            let _ = tx.rollback().await;
            (StatusCode::BAD_REQUEST, Json(ErrorResp { error: e.to_string() })).into_response()
        }
    }
}

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt::init();

    let db_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let internal_secret = std::env::var("RUST_INTERNAL_SECRET").unwrap_or_default();
    let jwt_secret = std::env::var("SUPABASE_JWT_SECRET").unwrap_or_default();
    let allowed_origin = std::env::var("ALLOWED_ORIGIN").unwrap_or_else(|_| "https://howabazar-web.vercel.app".into());
    let port: u16 = std::env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(8080);

    let pool = PgPoolOptions::new()
        .max_connections(30)
        .acquire_timeout(Duration::from_secs(5))
        .connect(&db_url)
        .await
        .expect("Failed to connect to Postgres");

    let state = AppState {
        db: pool,
        cache: Arc::new(DashMap::new()),
        rate_limits: Arc::new(DashMap::new()),
        internal_secret,
        jwt_secret,
    };

    let origin_header = allowed_origin.parse::<HeaderValue>().unwrap_or_else(|_| HeaderValue::from_static("*"));
    let cors = CorsLayer::new()
        .allow_origin(origin_header)
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([
            axum::http::header::CONTENT_TYPE,
            axum::http::header::AUTHORIZATION,
            axum::http::HeaderName::from_static("x-internal-secret"),
        ]);

    let app = Router::new()
        .route("/health", get(health))
        .route("/v1/mall/tabs", get(get_tabs))
        .route("/v1/mall/sections", get(get_sections))
        .route("/v1/mall/products", get(list_products))
        .route("/v1/mall/products/:id", get(get_product_detail))
        .route("/v1/mall/products/:id/related", get(get_related))
        .route("/v1/mall/products/:id/reviews", get(get_reviews))
        .route("/v1/mall/products/:id/fit-summary", get(get_fit_summary))
        .route("/v1/mall/products/:id/questions", get(get_questions))
        .route("/v1/mall/flash-sale", get(get_flash_sale))
        .route("/v1/mall/checkout", post(post_checkout))
        .layer(middleware::from_fn_with_state(state.clone(), security_and_rate_limit))
        .layer(CompressionLayer::new())
        .layer(RequestBodyLimitLayer::new(64 * 1024))
        .layer(TimeoutLayer::new(Duration::from_secs(10)))
        .layer(cors)
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    info!("HowaBazar Rust Supersonic API listening on {addr}");
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>())
        .await
        .unwrap();
}