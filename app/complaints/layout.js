import Shell from "@/components/Shell";

// Complaint details are visible to both students (their own) and admins.
export default function ComplaintLayout({ children }) {
  return <Shell>{children}</Shell>;
}
