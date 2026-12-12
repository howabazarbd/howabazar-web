"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { districtSlug, useUnions, useUpazilas, type BdLocationOption } from "@/hooks/useBdLocations";

/**
 * Phase 2 location cascade, rendered where the free-text area input used to
 * be (same select/input styles, no design change):
 *
 *   district (parent form) -> Upazila select -> Union/Area select
 *
 * The combined "Union, Upazila" value is written into the parent form's
 * existing `area` field, so mall_addresses needs no schema change.
 *
 * Fallback: while upazilas load, or if the bd_upazilas/bd_unions fetch
 * fails or returns empty (e.g. before the backend SQL is run), this renders
 * the original free-text area input, so checkout never breaks. "Other"
 * options keep a free-text path for places missing from the lists.
 *
 * The parent must clear `area` when division/district changes; this
 * component resets its own downstream selections on district change.
 */

const OTHER = "__other__";

interface Props {
  /** District English name from the parent form, e.g. "Kushtia". */
  district: string;
  /** Parent form's existing area value. */
  area: string;
  onAreaChange: (area: string) => void;
  /** Existing select classes from the parent form. */
  selectClassName: string;
  /** Existing input classes from the parent form. */
  inputClassName: string;
  /** Existing free-text area placeholder from the parent form. */
  areaPlaceholder: string;
}

export function LocationCascadeFields({
  district,
  area,
  onAreaChange,
  selectClassName,
  inputClassName,
  areaPlaceholder,
}: Props) {
  const { lang, pick } = useTranslation();
  const upazilasRaw = useUpazilas(district);
  const upazilas =
    upazilasRaw.key === `upazilas:${districtSlug(district)}`
      ? upazilasRaw
      : { options: [], status: "loading" as const, key: null };

  const [upazilaId, setUpazilaId] = useState("");
  const [unionId, setUnionId] = useState("");
  // Free-text union/area typed under an "Other" choice or a unions fallback.
  const [manualUnion, setManualUnion] = useState("");
  // True when the user typed a free-text area before the selects arrived
  // (or reopened the form with an area that matches no list entry): keep
  // showing the text input instead of yanking their text away.
  const [manualArea, setManualArea] = useState(false);

  const unionsRaw = useUnions(upazilaId && upazilaId !== OTHER ? upazilaId : null);
  const unions =
    upazilaId && upazilaId !== OTHER && unionsRaw.key !== `unions:${upazilaId}`
      ? { options: [], status: "loading" as const, key: null }
      : unionsRaw;
  const selectedUpazila = upazilas.options.find((o) => o.id === upazilaId);

  const label = (o: BdLocationOption) => (lang === "bn" && o.nameBn ? o.nameBn : o.nameEn);

  const preselectAttemptedRef = useRef(false);
  const unionPreselectAttemptedRef = useRef(false);

  // Reset downstream selections whenever the district changes.
  const prevDistrictRef = useRef(district);
  useEffect(() => {
    if (prevDistrictRef.current === district) return;
    prevDistrictRef.current = district;
    setUpazilaId("");
    setUnionId("");
    setManualUnion("");
    setManualArea(false);
    preselectAttemptedRef.current = false;
    unionPreselectAttemptedRef.current = false;
  }, [district]);

  // Preselect from an existing "Union, Upazila" area value (form reopened
  // after saving, or text typed before the lists loaded). Runs once per
  // district; a non-matching non-empty area switches to free-text mode.
  useEffect(() => {
    if (preselectAttemptedRef.current || upazilas.status !== "ready" || upazilaId) return;
    preselectAttemptedRef.current = true;
    if (!area.trim()) return;
    const parts = area.split(",").map((p) => p.trim()).filter(Boolean);
    const upazilaName = parts.length > 1 ? (parts[parts.length - 1] ?? "") : "";
    const match = upazilas.options.find(
      (o) => o.nameEn.toLowerCase() === upazilaName.toLowerCase()
    );
    if (match) {
      setUpazilaId(match.id);
    } else {
      setManualArea(true);
    }
  }, [upazilas.status, upazilas.options, upazilaId, area]);

  // Once unions for the preselected upazila arrive, preselect the union too.
  useEffect(() => {
    if (unionPreselectAttemptedRef.current || unions.status !== "ready" || unionId) return;
    if (!selectedUpazila) return;
    unionPreselectAttemptedRef.current = true;
    const parts = area.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length < 2) return;
    const unionName = parts.slice(0, -1).join(", ");
    const match = unions.options.find(
      (o) => o.nameEn.toLowerCase() === unionName.toLowerCase()
    );
    if (match) {
      setUnionId(match.id);
    } else {
      // Keep their existing text editable rather than discarding it.
      setUnionId(OTHER);
      setManualUnion(unionName);
    }
  }, [unions.status, unions.options, unionId, selectedUpazila, area]);

  const handleUpazilaChange = (value: string) => {
    setUpazilaId(value);
    setUnionId("");
    setManualUnion("");
    unionPreselectAttemptedRef.current = true; // user choice wins over preselect
    // Area stays empty until a union is chosen (or typed), so the form
    // cannot submit with only half the cascade filled in.
    onAreaChange("");
  };

  const handleUnionChange = (value: string) => {
    setUnionId(value);
    setManualUnion("");
    if (!selectedUpazila || !value || value === OTHER) {
      onAreaChange("");
      return;
    }
    const union = unions.options.find((o) => o.id === value);
    onAreaChange(union ? `${union.nameEn}, ${selectedUpazila.nameEn}` : "");
  };

  const handleManualUnionChange = (value: string) => {
    setManualUnion(value);
    const trimmed = value.trim();
    onAreaChange(
      trimmed && selectedUpazila ? `${trimmed}, ${selectedUpazila.nameEn}` : ""
    );
  };

  // Loading or fallback (tables missing/empty/error): original free-text
  // area input, exactly as before phase 2.
  if (upazilas.status !== "ready" || manualArea) {
    return (
      <input
        required
        value={area}
        onChange={(e) => onAreaChange(e.target.value)}
        placeholder={areaPlaceholder}
        className={inputClassName}
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <select
          required
          value={upazilaId}
          onChange={(e) => handleUpazilaChange(e.target.value)}
          className={selectClassName}
          aria-label={pick("Upazila", "উপজেলা")}
        >
          <option value="">{pick("Select Upazila *", "উপজেলা বাছুন *")}</option>
          {upazilas.options.map((o) => (
            <option key={o.id} value={o.id}>{label(o)}</option>
          ))}
          <option value={OTHER}>{pick("Other", "অন্যান্য")}</option>
        </select>

        {upazilaId && upazilaId !== OTHER && unions.status === "ready" ? (
          <select
            required
            value={unionId}
            onChange={(e) => handleUnionChange(e.target.value)}
            className={selectClassName}
            aria-label={pick("Union / Area", "ইউনিয়ন / এলাকা")}
          >
            <option value="">{pick("Select Union / Area *", "ইউনিয়ন / এলাকা বাছুন *")}</option>
            {unions.options.map((o) => (
              <option key={o.id} value={o.id}>{label(o)}</option>
            ))}
            <option value={OTHER}>{pick("Other", "অন্যান্য")}</option>
          </select>
        ) : (
          <select
            disabled
            value=""
            onChange={() => undefined}
            className={selectClassName}
            aria-label={pick("Union / Area", "ইউনিয়ন / এলাকা")}
          >
            <option value="">
              {upazilaId && upazilaId !== OTHER && unions.status === "loading"
                ? pick("Loading unions...", "ইউনিয়ন লোড হচ্ছে...")
                : pick("Select Union / Area *", "ইউনিয়ন / এলাকা বাছুন *")}
            </option>
          </select>
        )}
      </div>

      {upazilaId === OTHER && (
        // Upazila not listed: free-text area, as before.
        <input
          required
          value={area}
          onChange={(e) => onAreaChange(e.target.value)}
          placeholder={areaPlaceholder}
          className={inputClassName}
        />
      )}

      {selectedUpazila && unions.status === "fallback" && (
        // No union list for this upazila: type it, stored as "Union, Upazila".
        <input
          required
          value={manualUnion}
          onChange={(e) => handleManualUnionChange(e.target.value)}
          placeholder={pick("Union / Area *", "ইউনিয়ন / এলাকা *")}
          className={inputClassName}
        />
      )}

      {unionId === OTHER && selectedUpazila && (
        <input
          required
          value={manualUnion}
          onChange={(e) => handleManualUnionChange(e.target.value)}
          placeholder={pick("Union / Area *", "ইউনিয়ন / এলাকা *")}
          className={inputClassName}
        />
      )}
    </>
  );
}
