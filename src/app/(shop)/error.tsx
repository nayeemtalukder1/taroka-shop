"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap py-20 text-center"><h1 className="sign text-3xl">পেজটি খোলা যায়নি</h1><p className="mb-5 mt-2">This page did not load.</p><button className="btn" onClick={reset}>আবার চেষ্টা করুন / Try again</button></div>;
}
