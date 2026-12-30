"use client";

import { Catalog } from "@/components/catalog";
import { CertificateCard, type CertificateCategoryItem, type CertificateItem } from "./certificate-card";

export function CertFilter({ certificates, categories }: {
  certificates: CertificateItem[]; categories: CertificateCategoryItem[];
}) {
  return (
    <Catalog items={certificates} categories={categories} pageSize={9} className="credential-grid"
      name="sertifikat" search="Cari judul, penerbit, atau ID"
      date={c => c.issueDate} indexText={c => [c.issuer, c.description, c.credentialId]}>
      {(c, first) => <CertificateCard key={c.id} certificate={c} priority={first} />}
    </Catalog>
  );
}
