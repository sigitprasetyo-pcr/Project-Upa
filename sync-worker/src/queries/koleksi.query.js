const { runReadOnlyQuery } = require('../config/slimsPool');

const DDC_LABELS = {
  '0': 'Karya Umum',
  '1': 'Filsafat & Psikologi',
  '2': 'Agama',
  '3': 'Ilmu Sosial',
  '4': 'Bahasa',
  '5': 'Sains Murni',
  '6': 'Teknologi & Terapan',
  '7': 'Kesenian & Olahraga',
  '8': 'Kesusastraan',
  '9': 'Sejarah & Geografi'
};

/**
 * Lightweight indexed queries for total collection, DDC distribution,
 * internal digital resources, and top borrowed books this month.
 */
async function fetchKoleksiStats(pool) {
  const [biblioCountRows, itemCountRows, ddcRows, attachmentRows, popularRows] = await Promise.all([
    runReadOnlyQuery(pool, 'SELECT COUNT(*) AS total_judul FROM biblio'),
    runReadOnlyQuery(pool, 'SELECT COUNT(*) AS total_eksemplar FROM item'),
    runReadOnlyQuery(
      pool,
      `SELECT LEFT(TRIM(b.classification), 1) AS ddc_digit, COUNT(i.item_id) AS total_eks
       FROM biblio b
       INNER JOIN item i ON i.biblio_id = b.biblio_id
       WHERE b.classification IS NOT NULL AND b.classification REGEXP '^[0-9]'
       GROUP BY LEFT(TRIM(b.classification), 1)
       ORDER BY ddc_digit ASC`
    ),
    runReadOnlyQuery(
      pool,
      'SELECT COUNT(*) AS total_resource FROM biblio_attachment'
    ).catch(() => [{ total_resource: 0 }]),
    runReadOnlyQuery(
      pool,
      `SELECT b.biblio_id, b.title, b.classification,
              COALESCE(ma.author_name, 'Tim Penulis') AS author_name,
              COUNT(l.loan_id) AS borrow_count
       FROM loan l
       INNER JOIN item i ON i.item_code = l.item_code
       INNER JOIN biblio b ON b.biblio_id = i.biblio_id
       LEFT JOIN biblio_author ba ON ba.biblio_id = b.biblio_id AND ba.level = 1
       LEFT JOIN mst_author ma ON ma.author_id = ba.author_id
       WHERE l.loan_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY b.biblio_id, b.title, b.classification, ma.author_name
       ORDER BY borrow_count DESC
       LIMIT 10`
    )
  ]);

  const ddcClasses = Object.keys(DDC_LABELS).map((digit) => {
    const found = ddcRows.find((r) => String(r.ddc_digit) === digit);
    return {
      code: `${digit}00`,
      label: DDC_LABELS[digit],
      count: found ? Number(found.total_eks) : 0
    };
  });

  return {
    totalJudul: Number(biblioCountRows[0]?.total_judul || 0),
    totalEksemplar: Number(itemCountRows[0]?.total_eksemplar || 0),
    totalResourceInternal: Number(attachmentRows[0]?.total_resource || 0),
    ddcClasses,
    popularBooks: popularRows.map((row, idx) => ({
      rank: String(idx + 1).padStart(2, '0'),
      title: row.title || 'Judul Koleksi',
      category: row.classification ? `DDC ${row.classification}` : 'Koleksi Umum',
      author: row.author_name || 'Tim Penulis',
      borrowCount: Number(row.borrow_count || 0)
    }))
  };
}

module.exports = {
  fetchKoleksiStats,
  DDC_LABELS
};
