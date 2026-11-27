const { runReadOnlyQuery } = require('../config/slimsPool');

/**
 * Queries for academic thesis / karya ilmiah counts (D3/TA, Skripsi, Tesis, Disertasi)
 * via GMD / coll_type / notes and latest ingested items.
 */
async function fetchKaryaIlmiahStats(pool) {
  const [summaryRows, latestRows] = await Promise.all([
    runReadOnlyQuery(
      pool,
      `SELECT
         SUM(CASE WHEN LOWER(COALESCE(g.gmd_name, b.notes, '')) REGEXP 'd3|tugas akhir|diploma' THEN 1 ELSE 0 END) AS d3_ta,
         SUM(CASE WHEN LOWER(COALESCE(g.gmd_name, b.notes, '')) REGEXP 'skripsi|s1|sarjana' THEN 1 ELSE 0 END) AS skripsi_s1,
         SUM(CASE WHEN LOWER(COALESCE(g.gmd_name, b.notes, '')) REGEXP 'tesis|s2|magister' THEN 1 ELSE 0 END) AS tesis_s2,
         SUM(CASE WHEN LOWER(COALESCE(g.gmd_name, b.notes, '')) REGEXP 'disertasi|s3|doktor' THEN 1 ELSE 0 END) AS disertasi_s3
       FROM biblio b
       LEFT JOIN mst_gmd g ON g.gmd_id = b.gmd_id
       WHERE b.gmd_id IS NOT NULL`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT b.biblio_id, b.title, COALESCE(b.publish_year, YEAR(CURDATE())) AS publish_year,
              COALESCE(g.gmd_name, 'Karya Ilmiah') AS doc_type,
              COALESCE(NULLIF(b.publisher_id, 0), 'Repositori Akademik') AS unit_name
       FROM biblio b
       LEFT JOIN mst_gmd g ON g.gmd_id = b.gmd_id
       WHERE LOWER(COALESCE(g.gmd_name, '')) REGEXP 'skripsi|tesis|disertasi|tugas akhir|karya ilmiah'
       ORDER BY b.input_date DESC, b.biblio_id DESC
       LIMIT 8`
    )
  ]);

  const d3 = Number(summaryRows[0]?.d3_ta || 0);
  const s1 = Number(summaryRows[0]?.skripsi_s1 || 0);
  const s2 = Number(summaryRows[0]?.tesis_s2 || 0);
  const s3 = Number(summaryRows[0]?.disertasi_s3 || 0);

  return {
    counts: {
      d3Ta: d3,
      skripsiS1: s1,
      tesisS2: s2,
      disertasiS3: s3,
      total: d3 + s1 + s2 + s3
    },
    latest: latestRows.map((row) => {
      const upper = String(row.doc_type || '').toUpperCase();
      let badge = 'KARYA ILMIAH';
      if (upper.includes('DISERTASI') || upper.includes('S3')) badge = 'DISERTASI - S3';
      else if (upper.includes('TESIS') || upper.includes('S2')) badge = 'TESIS - S2';
      else if (upper.includes('SKRIPSI') || upper.includes('S1')) badge = 'SKRIPSI - S1';
      else if (upper.includes('D3') || upper.includes('TUGAS AKHIR')) badge = 'D3 / TA';

      return {
        id: `#REPOS-${row.biblio_id}`,
        badge,
        title: row.title,
        faculty: 'Repositori Universitas',
        year: String(row.publish_year || new Date().getFullYear())
      };
    })
  };
}

module.exports = {
  fetchKaryaIlmiahStats
};
