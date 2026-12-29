import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";

export default async function DetailsPage() {
  return (
    <>
      <AdminTitle title="Details gallery">Close views shown at the end of the Work page: finishes, furniture, styling.</AdminTitle>
      <CollectionEditor
        table="details"
        noun="detail"
        titleField="title"
        thumbField="image"
        fields={[
          { kind: "text", name: "title", label: "Name", hint: "Only shown here in the dashboard.", required: true },
          { kind: "photo", name: "image", label: "Photograph" },
          { kind: "tick", name: "published", label: "Show on the website" },
        ]}
        rows={await adminRows("details")}
      />
    </>
  );
}
