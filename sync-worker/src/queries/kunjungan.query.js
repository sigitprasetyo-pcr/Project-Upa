const { runReadOnlyQuery } = require('../config/slimsPool');

/**
 * Lightweight indexed queries for today's visitors, hourly trend,
 * gender breakdown, age groups, and faculty/institution distribution.
 */
async function fetchKunjunganStats(pool) {
  const [todayRows, yesterdayRows, hourlyRows, genderRows, facultyRows, ageRows] = await Promise.all([
    runReadOnlyQuery(
      pool,
      `SELECT COUNT(*) AS total_today
       FROM visitor_count
       WHERE checkin_date >= CURDATE() AND checkin_date < DATE_ADD(CURDATE(), INTERVAL 1 DAY)`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT COUNT(*) AS total_yesterday
       FROM visitor_count
       WHERE checkin_date >= DATE_SUB(CURDATE(), INTERVAL 1 DAY) AND checkin_date < CURDATE()`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT HOUR(checkin_date) AS visit_hour, COUNT(*) AS total
       FROM visitor_count
       WHERE checkin_date >= CURDATE() AND checkin_date < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
       GROUP BY HOUR(checkin_date)
       ORDER BY visit_hour ASC`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT COALESCE(m.gender, 1) AS gender_code, COUNT(*) AS total
       FROM visitor_count v
       LEFT JOIN member m ON m.member_id = v.member_id
       WHERE v.checkin_date >= CURDATE() AND v.checkin_date < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
       GROUP BY COALESCE(m.gender, 1)`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT COALESCE(NULLIF(TRIM(v.institution), ''), NULLIF(TRIM(m.inst_name), ''), 'Umum & Lainnya') AS faculty_name,
              COUNT(*) AS total
       FROM visitor_count v
       LEFT JOIN member m ON m.member_id = v.member_id
       WHERE v.checkin_date >= CURDATE() AND v.checkin_date < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
       GROUP BY faculty_name
       ORDER BY total DESC
       LIMIT 4`
    ),
    runReadOnlyQuery(
      pool,
      `SELECT
         SUM(CASE WHEN TIMESTAMPDIFF(YEAR, m.birth_date, CURDATE()) BETWEEN 18 AND 21 THEN 1 ELSE 0 END) AS age_18_21,
         SUM(CASE WHEN TIMESTAMPDIFF(YEAR, m.birth_date, CURDATE()) BETWEEN 22 AND 25 THEN 1 ELSE 0 END) AS age_22_25,
         SUM(CASE WHEN m.birth_date IS NOT NULL AND TIMESTAMPDIFF(YEAR, m.birth_date, CURDATE()) > 25 THEN 1 ELSE 0 END) AS age_26_plus
       FROM visitor_count v
       INNER JOIN member m ON m.member_id = v.member_id
       WHERE v.checkin_date >= CURDATE() AND v.checkin_date < DATE_ADD(CURDATE(), INTERVAL 1 DAY)`
    ).catch(() => [{ age_18_21: 0, age_22_25: 0, age_26_plus: 0 }])
  ]);

  const totalToday = Number(todayRows[0]?.total_today || 0);
  const totalYesterday = Number(yesterdayRows[0]?.total_yesterday || 0);
  const deltaPct = totalYesterday > 0
    ? Number((((totalToday - totalYesterday) / totalYesterday) * 100).toFixed(1))
    : 0;

  let female = 0;
  let male = 0;
  for (const r of genderRows) {
    // SLiMS convention: gender = 0 (Female/Perempuan), 1 (Male/Laki-laki)
    if (Number(r.gender_code) === 0) female += Number(r.total || 0);
    else male += Number(r.total || 0);
  }
  const genderSum = Math.max(1, female + male);

  const a1 = Number(ageRows[0]?.age_18_21 || 0);
  const a2 = Number(ageRows[0]?.age_22_25 || 0);
  const a3 = Number(ageRows[0]?.age_26_plus || 0);
  const ageTotal = Math.max(1, a1 + a2 + a3);

  const hourlyMap = new Map(hourlyRows.map((r) => [Number(r.visit_hour), Number(r.total)]));
  const hourlyTrend = [];
  for (let h = 8; h <= 16; h += 1) {
    hourlyTrend.push({
      hour: `${String(h).padStart(2, '0')}:00`,
      count: hourlyMap.get(h) || 0
    });
  }

  return {
    totalToday,
    totalYesterday,
    deltaPct,
    faculties: facultyRows.map((r) => ({
      name: r.faculty_name,
      count: Number(r.total || 0)
    })),
    gender: {
      femaleCount: female,
      maleCount: male,
      femalePct: Math.round((female / genderSum) * 100),
      malePct: Math.round((male / genderSum) * 100)
    },
    ageGroups: [
      { label: '18–21 thn', pct: Math.round((a1 / ageTotal) * 100) },
      { label: '22–25 thn', pct: Math.round((a2 / ageTotal) * 100) }
    ],
    hourlyTrend
  };
}

module.exports = {
  fetchKunjunganStats
};
