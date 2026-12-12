import { PageHeader } from "@/components/ui";
import ComplaintForm from "@/components/ComplaintForm";

export const metadata = { title: "Raise Complaint – CampusFix AI" };

export default function NewComplaintPage() {
  return (
    <>
      <PageHeader title="Raise a new complaint" subtitle="Describe the problem in your own words. Our AI will classify and route it automatically." />
      <ComplaintForm />
    </>
  );
}
