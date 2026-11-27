const { runReadOnlyQuery } = require('../config/slimsPool');

/**
 * Lightweight indexed queries for circulation loans, returns,
 * new member registrations, and fines settled today.
 */
async function fetchTransaksiStats(pool) {
  const [totalAllRows, loanTodayRows, returnTodayRows, newMemberRows, finesTodayRows] = await Promise.all([
    runReadOnlyQuery(pool, 'SELECT COUNT(*) AS total_all FROM loan'),
    runReadOnlyQuery(
      pool,
      'SELECT COUNT(*) AS loans_today FROM loan WHERE loan_date = CURDATE()'
    ),
    runReadOnlyQuery(
      pool,
      'SELECT COUNT(*) AS returns_today FROM loan WHERE is_return = 1 AND return_date = CURDATE()'
    ),
    runReadOnlyQuery(
      pool,
      'SELECT COUNT(*) AS new_members FROM member WHERE register_date = CURDATE()'
    ),
    runReadOnlyQuery(
      pool,
      'SELECT COUNT(*) AS fines_count, COALESCE(SUM(credit), 0) AS fines_paid FROM fines WHERE fines_date = CURDATE() AND credit > 0'
    ).catch(() => [{ fines_count: 0, fines_paid: 0 }])
  ]);

  return {
    totalAkumulasi: Number(totalAllRows[0]?.total_all || 0),
    peminjamanHariIni: Number(loanTodayRows[0]?.loans_today || 0),
    pengembalianHariIni: Number(returnTodayRows[0]?.returns_today || 0),
    pendaftaranBaruHariIni: Number(newMemberRows[0]?.new_members || 0),
    penyelesaianDendaHariIni: Number(finesTodayRows[0]?.fines_count || 0),
    totalDendaTerbayarHariIni: Number(finesTodayRows[0]?.fines_paid || 0)
  };
}

module.exports = {
  fetchTransaksiStats
};
