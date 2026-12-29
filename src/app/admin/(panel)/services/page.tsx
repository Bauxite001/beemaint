import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";

export default async function ServicesPage() {
  return (
    <>
      <AdminTitle title="Services">List only services the business offers. Leave out prices.</AdminTitle>
      <CollectionEditor
        table="services"
        noun="service"
        titleField="title"
        thumbField="image"
        fields={[
          { kind: "text", name: "title", label: "Name", required: true },
          { kind: "text", name: "description", label: "Description", lines: 3 },
          { kind: "photo", name: "image", label: "Photograph" },
          { kind: "tick", name: "published", label: "Show on the website" },
        ]}
        rows={await adminRows("services")}
      />
    </>
  );
}
