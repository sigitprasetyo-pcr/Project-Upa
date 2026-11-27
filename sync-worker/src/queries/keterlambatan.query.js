const { runReadOnlyQuery } = require('../config/slimsPool');

/**
 * Mask last 3 characters of student/member ID (NIM/NIP) with '***' for TV privacy.
 */
function maskNim(memberId) {
  if (!memberId) return '***';
  const raw = String(memberId).trim();
  if (raw.length <= 3) return '*'.repeat(raw.length);
  return `${raw.slice(0, -3)}***`;
}

function getInitials(name) {
  if (!name) return 'PM';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/**
 * Lightweight indexed query for overdue loans with member NIM masking.
 */
async function fetchKeterlambatanStats(pool) {
  const [countRows, listRows] = await Promise.all([
    runReadOnlyQuery(
      pool,
      `SELECT COUNT(*) AS total_overdue
       FROM loan
       WHERE is_return = 0 AND due_date < CURDATE()`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT l.loan_id, l.member_id, m.member_name,
              COALESCE(NULLIF(TRIM(m.inst_name), ''), 'Civitas Akademika') AS faculty,
              b.title AS book_title,
              DATEDIFF(CURDATE(), l.due_date) AS days_late,
              COALESCE(mt.fine_each_day, 5000) AS fine_per_day
       FROM loan l
       INNER JOIN member m ON m.member_id = l.member_id
       LEFT JOIN mst_member_type mt ON mt.member_type_id = m.member_type_id
       INNER JOIN item i ON i.item_code = l.item_code
       INNER JOIN biblio b ON b.biblio_id = i.biblio_id
       WHERE l.is_return = 0 AND l.due_date < CURDATE()
       ORDER BY l.due_date ASC
       LIMIT 15`
    )
  ]);

  return {
    totalOverdueCount: Number(countRows[0]?.total_overdue || 0),
    items: listRows.map((row) => {
      const daysLate = Math.max(1, Number(row.days_late || 1));
      const finePerDay = Number(row.fine_per_day || 5000);
      return {
        loanId: row.loan_id,
        initials: getInitials(row.member_name),
        memberName: row.member_name || 'Pemustaka',
        maskedNim: maskNim(row.member_id),
        faculty: row.faculty,
        bookTitle: row.book_title || 'Koleksi Perpustakaan',
        daysLate,
        fineAmount: daysLate * finePerDay
      };
    })
  };
}

module.exports = {
  fetchKeterlambatanStats,
  maskNim,
  getInitials
};
