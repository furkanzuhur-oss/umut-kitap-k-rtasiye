export function getProductImage(images: string | string[] | null | undefined): string {
  if (!images) return "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=800&auto=format&fit=crop";
  try {
    const imgs = typeof images === "string" ? JSON.parse(images) : images;
    return imgs?.[0] ?? "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=800&auto=format&fit=crop";
  } catch {
    return "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=800&auto=format&fit=crop";
  }
}
