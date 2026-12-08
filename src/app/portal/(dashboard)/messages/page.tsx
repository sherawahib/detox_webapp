import { MessagesInboxClient } from "@/components/portal/MessagesInboxClient";

export default function MessagesPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Patient Messages</h1>
        <p className="mt-1 text-sm text-sky-700">
          Questions from patients after assessments. Open a thread to reply.
        </p>
      </div>
      <MessagesInboxClient />
    </div>
  );
}
