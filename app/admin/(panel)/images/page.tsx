import MediaLibrary from "@/components/admin/MediaLibrary";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getMedia } from "@/lib/admin/media-actions";

export const metadata = { title: "Images" };

export default async function ImagesPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Images" help="نئی تصویر اپ لوڈ کریں، پرانی بدلیں، یا تصویر کی تفصیل لکھیں۔" />
      <MediaLibrary initial={await getMedia()} />
    </>
  );
}
