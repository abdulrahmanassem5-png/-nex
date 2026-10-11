export function JsonLd() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://makhzany.com";

  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "مخزني - Makhzany",
    "operatingSystem": "All (Web-based)",
    "applicationCategory": "BusinessApplication",
    "url": baseUrl,
    "description": "نظام مخزني المتكامل لإدارة المخازن والمستودعات ومراقبة الأرصدة وإصدار أذون الصرف والإضافة وتتبع كارت الصنف بدقة وسرعة فائقة.",
    "softwareVersion": "2.5.0",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
    },
    "featureList": [
      "إدارة المخازن المتعددة والمستودعات",
      "تتبع كارت الصنف وحركة المخزون لحظياً",
      "أذون الصرف والإضافة والتحويل بين الفروع",
      "نظام تنبيهات الحد الأدنى للأصناف وتفادي العجز",
      "تقارير محاسبية فورية للأرباح والمبيعات والمشتريات",
      "دعم الباركود والطباعة الحرارية للفواتير",
      "نظام صلاحيات مستخدمين متعدد المستويات ومسار تدقيق شامل",
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "128",
      "bestRating": "5",
      "worstRating": "1",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "مخزني لإدارة المخازن السحابية",
    "alternateName": "Makhzany Cloud ERP",
    "url": baseUrl,
    "logo": `${baseUrl}/logo.png`,
    "sameAs": [
      "https://twitter.com/makhzany",
      "https://linkedin.com/company/makhzany",
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "ما هو نظام مخزني وما الفائدة منه؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "مخزني هو برنامج سحابي متطور لإدارة المستودعات، يتيح للشركات والمؤسسات تتبع حركات الوارد والمنصرف، معرفة أرصدة الأصناف بدقة متناهية، منع الركود والعجز، وإصدار تقارير مالية وجرد فوري بنقرة زر.",
        },
      },
      {
        "@type": "Question",
        "name": "هل يدعم نظام مخزني العمل على الهواتف والأجهزة اللوحية وقارئات الباركود؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "نعم، النظام متجاوب بالكامل ويعمل عبر أي متصفح إنترنت على الهواتف والأجهزة اللوحية وأجهزة الكمبيوتر، مع دعم كامل لقارئات الباركود والطباعة المباشرة.",
        },
      },
      {
        "@type": "Question",
        "name": "كيف يضمن نظام مخزني حماية بيانات المخزون والحسابات؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "يتم تأمين النظام بأعلى معايير التشفير (Bcrypt & JWT)، مع مسار تدقيق كامل لكل حركة وسجل نشاط المستخدمين وصلاحيات دقيقة لكل دور وظيفي.",
        },
      },
      {
        "@type": "Question",
        "name": "هل يدعم النظام اللغتين العربية والإنجليزية؟",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "نعم، يدعم نظام مخزني التبديل الفوري بين الواجهتين العربية (RTL) والإنجليزية (LTR) لتسهيل العمل على مختلف فرق العمل.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
