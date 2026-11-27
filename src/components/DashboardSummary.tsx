import type { KendalaRecord } from '../types/kendala';

interface DashboardSummaryProps {
  records: KendalaRecord[];
  loading: boolean;
}

export function DashboardSummary({ records, loading }: DashboardSummaryProps) {
  const total = records.length;
  const baruCount = records.filter((item) => item.status === 'Baru').length;
  const diprosesCount = records.filter((item) => item.status === 'Diproses').length;
  const selesaiCount = records.filter((item) => item.status === 'Selesai').length;

  const aplikasiCount = records.filter((item) => item.kategori === 'Aplikasi').length;
  const serverCount = records.filter((item) => item.kategori === 'Server').length;

  const aplikasiPct = total > 0 ? Math.round((aplikasiCount / total) * 100) : 0;
  const serverPct = total > 0 ? 100 - aplikasiPct : 0;

  const statItems = [
    {
      label: 'Total Kendala',
      value: total,
      description: 'Seluruh laporan tercatat',
      valueClass: 'text-slate-900',
    },
    {
      label: 'Status Baru',
      value: baruCount,
      description: 'Menunggu tinjauan tim IT',
      valueClass: 'text-blue-700',
    },
    {
      label: 'Status Diproses',
      value: diprosesCount,
      description: 'Sedang dalam penanganan',
      valueClass: 'text-amber-700',
    },
    {
      label: 'Status Selesai',
      value: selesaiCount,
      description: 'Kendala telah teratasi',
      valueClass: 'text-emerald-700',
    },
  ];

  return (
    <section id="ringkasan" aria-labelledby="heading-ringkasan" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="heading-ringkasan"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            Dashboard Pemantauan Kendala SIMAM
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Rekap laporan kendala operasional aplikasi dan server secara real-time untuk guru dan tim IT sekolah.
          </p>
        </div>
      </div>

      {/* Kartu Statistik Real-Time */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statItems.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-colors"
          >
            <p className="text-xs font-medium text-slate-500">{stat.label}</p>
            {loading ? (
              <div className="mt-2 h-8 w-16 animate-pulse rounded bg-slate-100" />
            ) : (
              <p className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${stat.valueClass}`}>
                {stat.value}
              </p>
            )}
            <p className="mt-1.5 text-xs text-slate-500">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Ringkasan Perbandingan Aplikasi vs Server */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Perbandingan Kategori Kendala: Aplikasi vs Server
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Proporsi kendala terkait antarmuka/fitur aplikasi dibandingkan stabilitas server dan database.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm tabular-nums">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-700" aria-hidden="true" />
              <span className="text-slate-600">Aplikasi:</span>
              <span className="font-mono font-semibold text-slate-900">{aplikasiCount}</span>
              <span className="text-xs text-slate-500">({aplikasiPct}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
              <span className="text-slate-600">Server:</span>
              <span className="font-mono font-semibold text-slate-900">{serverCount}</span>
              <span className="text-xs text-slate-500">({serverPct}%)</span>
            </div>
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex"
          role="img"
          aria-label={`Perbandingan kendala: Aplikasi ${aplikasiCount} (${aplikasiPct}%), Server ${serverCount} (${serverPct}%)`}
        >
          {total > 0 ? (
            <>
              <div
                className="h-full bg-blue-700 transition-all duration-300"
                style={{ width: `${aplikasiPct}%` }}
              />
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${serverPct}%` }}
              />
            </>
          ) : (
            <div className="h-full w-full bg-slate-200" />
          )}
        </div>
      </div>
    </section>
  );
}
