export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-prose flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Motolens</h1>
      <p className="text-lg">
        Motosiklet veya scooter almadan önce, ilan fotoğraflarında görülebilen
        olası sorunları anlamana yardım eder.
      </p>
      <p className="text-muted-foreground">
        Uygulama yapım aşamasında; henüz analiz yapılamıyor. Motolens ekspertiz
        veya mekanik muayene yerine geçmez.
      </p>
    </main>
  );
}
