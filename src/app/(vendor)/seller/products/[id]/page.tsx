export default async function SellerProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <div className="mx-auto max-w-2xl my-6 rounded-2xl bg-white p-6 border"><h1 className="font-bold">Edit Product: {id}</h1></div>;
}