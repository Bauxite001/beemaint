import { CollectionEditor } from "@/components/admin/CollectionEditor";
import { AdminTitle } from "@/components/admin/ui";
import { adminRows } from "@/lib/admin-rows";

export default async function TestimonialsPage() {
  return (
    <>
      <AdminTitle title="Testimonials">Add only words a client really gave you and agreed to share. The section stays off the homepage until one is shown.</AdminTitle>
      <CollectionEditor
        table="testimonials"
        noun="testimonial"
        titleField="quote"
        fields={[
          { kind: "text", name: "quote", label: "What they said", lines: 4, required: true },
          { kind: "text", name: "name", label: "Name", required: true },
          { kind: "text", name: "context", label: "About them (optional)", hint: "For example: Living room and dining room" },
          { kind: "tick", name: "published", label: "Show on the website" },
        ]}
        rows={await adminRows("testimonials")}
      />
    </>
  );
}
