import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IndependenceNotice from "@/components/IndependenceNotice";
import MyCompany from "@/components/MyCompany";
import PageHead from "@/components/PageHead";
import { steps } from "@/content/checklist";
import { accountsOn } from "@/lib/accounts";

export const metadata: Metadata = { title: "My Company", description: "Your saved checklist and deadlines.", robots: { index: false } };

export default function MyCompanyPage() {
  if (!accountsOn) notFound();
  return (
    <>
      <PageHead title="My Company" intro="Your checklist and deadlines, on every device." />
      <div className="container page-body">
        <div className="prose"><IndependenceNotice /></div>
        <MyCompany steps={steps.map(({ slug, title }) => ({ slug, title }))} />
      </div>
    </>
  );
}
