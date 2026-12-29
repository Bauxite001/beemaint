import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";

export default async function DesignersPage() {
  return (
    <>
      <AdminTitle title="Designers">Each designer has a page with their profile and their rooms.</AdminTitle>
      <CollectionEditor
        table="designers"
        noun="designer"
        titleField="name"
        thumbField="image"
        fields={[
          { kind: "text", name: "name", label: "Name", required: true },
          { kind: "text", name: "bio", label: "Profile", hint: "The first sentence also appears on the homepage.", lines: 6 },
          { kind: "slug", name: "slug", from: "name", label: "Web address", hint: "Small letters, numbers and hyphens." },
          { kind: "photo", name: "image", label: "Portrait, or a room they designed" },
        ]}
        rows={await adminRows("designers")}
      />
    </>
  );
}
