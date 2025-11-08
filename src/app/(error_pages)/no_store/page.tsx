
// import { getCurrentUser } from "@/features/authentication/utils/auth";
import { ProtectedPage } from "@/features/authentication/utils/protected-page";
// import { SingleImageUploaderWithPreview } from "@/features/fileManager/components/single-image-uploader-with-preview";

export default async function EmptyPage() {
  await ProtectedPage();
  // const user = await getCurrentUser();
  return (
    <div className="flew flex-row">
      <div>
        Store not found. <br/>
        {/* userID= {user?.id} <br/>
        userName= {user?.name} <br/> */}

      </div>
    </div>
  );
}
