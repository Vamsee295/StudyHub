// Upgraded Quant templates, group B: speed/distance, trains, boats, races, work, pipes, chain rule.
import { fmt, gcd, lcm, type Generator } from "./core";
import { clock, close, mcq, names, ratio } from "./quant-kit";

const kmh = (x: number) => `${fmt(x)} km/h`;
const hrs = (x: number) => `${fmt(x)} hours`;
const mins = (x: number) => `${fmt(x)} minutes`;
const days = (x: number) => `${fmt(x)} days`;
const secs = (x: number) => `${fmt(x)} seconds`;

export const quantPlusB: Record<string, Generator> = {
  "time-speed-distance": {
    Medium: [
      (r) => {
        let d = 120, v1 = 30, v2 = 60, avg = 0;
        for (let g = 0; g < 400; g++) {
          d = r.pick([60, 120, 180, 240]); v1 = r.pick([20, 30, 40, 60]); v2 = r.pick([30, 40, 60, 90]);
          if (v1 === v2) continue;
          avg = d / (d / 3 / v1 + (2 * d) / 3 / v2);
          if (Number.isInteger(avg)) break;
        }
        const [n] = names(r, 1);
        return mcq(r, {
          q: `${n} drives a ${d} km route. The first third of the distance is covered at ${v1} km/h and the remaining two-thirds at ${v2} km/h. What is the average speed for the whole trip?`,
          ans: avg, bad: [(v1 + v2) / 2, (v1 + 2 * v2) / 3, (2 * v1 + v2) / 3, (2 * v1 * v2) / (v1 + v2)], f: kmh,
          why: `Time = ${d / 3}/${v1} + ${(2 * d) / 3}/${v2} = ${fmt(d / 3 / v1 + (2 * d) / 3 / v2)} h. Average speed = total distance ÷ total time = ${d} ÷ ${fmt(d / 3 / v1 + (2 * d) / 3 / v2)} = ${avg}.`,
          trap: `average speed is total distance ÷ total time; averaging the speeds ignores that more time is spent at the slower speed.`,
          proof: () => { let t = 0; for (let i = 0; i < 3; i++) t += (d / 3) / (i === 0 ? v1 : v2); return close(d / t, avg, 1e-9); },
        });
      },
      (r) => {
        const [a, b] = r.pick([[3, 4], [4, 5], [5, 6], [2, 3], [6, 7]]), late = r.pick([10, 15, 20, 30]);
        const U = (late * a) / (b - a);
        return mcq(r, {
          q: `Walking at ${a}/${b} of his usual speed, an office worker reaches his office ${late} minutes late. How long does he usually take for the journey?`,
          ans: U, bad: [late * b, late * a, (late * b) / (b - a), U + late], f: mins,
          why: `Time is inversely proportional to speed, so the slower walk takes ${b}/${a} of the usual time. Extra = (${b}/${a} − 1)U = ${late} → U = ${late}×${a}/${b - a} = ${U}.`,
          trap: `a speed fraction of ${a}/${b} multiplies TIME by ${b}/${a} (the reciprocal).`,
          proof: () => close(U * (b / a) - U, late),
        });
      },
    ],
    Hard: [
      (r) => {
        const [a, b] = r.pick([[40, 60], [30, 50], [45, 60], [50, 70]]), gap = r.pick([1, 1.5, 2]);
        const startA = 8 * 60, startB = startA + gap * 60, tH = (a * gap) / (b - a), meet = startB + tH * 60;
        return mcq(r, {
          q: `A bus leaves a depot at 8:00 AM travelling at ${a} km/h. A car leaves the same depot ${fmt(gap * 60)} minutes later on the same road at ${b} km/h. At what time does the car overtake the bus?`,
          ans: clock(meet), bad: [clock(startA + tH * 60), clock(startB + (a * gap * 60) / b), clock(meet + 30), clock(startB + tH * 30)],
          why: `Head start of the bus = ${a} × ${gap} = ${a * gap} km. Closing speed = ${b} − ${a} = ${b - a} km/h → ${fmt(tH)} h after the car starts, i.e. at ${clock(meet)}.`,
          trap: `the clock time is measured from the car's start, not from 8:00 AM.`,
          proof: () => { let t = startB; while (b * ((t - startB) / 60) < a * ((t - startA) / 60)) t++; return Math.abs(t - meet) <= 1; },
        });
      },
      (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5]]), k = r.pick([1, 2, 3]), t = p * q * k;
        const a = (q * t) / p, b = (p * t) / q;
        return mcq(r, {
          q: `Two cyclists start at the same time from towns X and Y and travel towards each other. After they meet, the first cyclist takes ${fmt(a)} hours to reach Y and the second takes ${fmt(b)} hours to reach X. What is the ratio of the speed of the first to that of the second?`,
          ans: `${p}:${q}`, bad: [`${q}:${p}`, `${p * p}:${q * q}`, ratio(a, b), ratio(b, a)],
          why: `Speed ratio = √(time of 2nd after meeting : time of 1st after meeting) = √(${fmt(b)}:${fmt(a)}) = ${p}:${q}.`,
          trap: `the ratio of speeds is the SQUARE ROOT of the ratio of the post-meeting times (and inverted), not the times themselves.`,
          proof: () => close(Math.sqrt(b / a), p / q, 1e-9),
        });
      },
    ],
  },

  trains: {
    Medium: [
      (r) => {
        const m = r.int(4, 8), t = r.int(6, 14), S = 18 * m, tot = 5 * m * t, v1 = 9 * r.int(2, 2 * m - 2), v2 = S - v1;
        const L1 = 10 * r.int(3, Math.floor(tot / 10) - 3), L2 = tot - L1;
        return mcq(r, {
          q: `Two trains of lengths ${L1} m and ${L2} m run on parallel tracks in opposite directions at ${v1} km/h and ${v2} km/h. How long do they take to cross each other completely?`,
          ans: t, bad: [(L1 + L2) / ((v1 - v2 !== 0 ? Math.abs(v1 - v2) : 9) * 5 / 18), (L1 + L2) / (S * 5 / 18) * 2, t + 3, Math.abs(L1 - L2) / (S * 5 / 18) + 2], f: secs,
          why: `Relative speed = ${v1} + ${v2} = ${S} km/h = ${5 * m} m/s. Distance = ${L1} + ${L2} = ${tot} m. Time = ${tot}/${5 * m} = ${t} s.`,
          trap: `opposite directions → add the speeds; and add BOTH train lengths.`,
          proof: () => { let d = 0, s = 0; while (d < tot) { d += ((v1 + v2) * 1000) / 3600; s++; } return Math.abs(s - t) <= 1 && close((tot * 3600) / ((v1 + v2) * 1000), t, 1e-9); },
        });
      },
      (r) => {
        const m = r.int(1, 3), t = r.int(30, 50), D = 18 * m, tot = 5 * m * t, v2 = 9 * r.int(3, 8), v1 = v2 + D;
        const L2 = 10 * r.int(4, Math.floor(tot / 10) - 6), L1 = tot - L2;
        return mcq(r, {
          q: `A ${L1} m long express train runs at ${v1} km/h and overtakes a ${L2} m long goods train moving in the same direction at ${v2} km/h. How many seconds does it take to pass the goods train completely?`,
          ans: t, bad: [tot / (((v1 + v2) * 5) / 18), L1 / ((D * 5) / 18), tot / ((v1 * 5) / 18), t * 2],
          f: secs,
          why: `Relative speed = ${v1} − ${v2} = ${D} km/h = ${5 * m} m/s. Distance = ${L1} + ${L2} = ${tot} m. Time = ${tot}/${5 * m} = ${t} s.`,
          trap: `same direction → subtract the speeds; the distance still includes both lengths.`,
          proof: () => { let a = 0, b = tot, s = 0; while (a < b) { a += (v1 * 1000) / 3600; b = tot + (v2 * 1000 / 3600) * (s + 1); s++; } return Math.abs(s - t) <= 1; },
        });
      },
    ],
    Hard: [
      (r) => {
        const v = 5 * r.int(2, 6), t1 = r.int(8, 16), P = v * r.int(4, 12), t2 = t1 + P / v, kmhV = (v * 18) / 5;
        return mcq(r, {
          q: `A train takes ${t1} seconds to pass a signal post and ${t2} seconds to cross a ${P} m long bridge. What is the speed of the train in km/h?`,
          ans: kmhV, bad: [(P / t2) * 3.6, (P / t1) * 3.6, v, ((P + v * t1) / t2) * 3.6 + 9], f: kmh,
          why: `The extra ${t2 - t1} s is the time to cover the bridge length: speed = ${P}/${t2 - t1} = ${v} m/s = ${v} × 18/5 = ${kmhV} km/h.`,
          trap: `dividing the bridge length by the full crossing time ignores the train's own length.`,
          proof: () => { const L = v * t1; return close((L + P) / v, t2) && close(v * 3.6, kmhV); },
        });
      },
      (r) => {
        const m = r.int(3, 7), t = r.int(5, 12), s = 18 * m, u = r.pick([3, 6, 9]), v = s - u, L = 5 * m * t;
        return mcq(r, {
          q: `A train ${L} m long travelling at ${v} km/h passes a man jogging towards it along the track at ${u} km/h. How many seconds does it take to pass him?`,
          ans: t, bad: [L / ((v * 5) / 18), L / (((v - u) * 5) / 18), t + 2, L / ((s * 5) / 18) * 1.5], f: secs,
          why: `Moving towards each other, relative speed = ${v} + ${u} = ${s} km/h = ${5 * m} m/s. Time = ${L}/${5 * m} = ${t} s.`,
          trap: `the man is moving towards the train, so his speed adds to the train's.`,
          proof: () => { let d = 0, sec = 0; while (d < L) { d += (s * 1000) / 3600; sec++; } return Math.abs(sec - t) <= 1; },
        });
      },
    ],
  },

  "boats-and-streams": {
    Medium: [
      (r) => {
        let b = 10, s = 2, d = 0;
        for (let g = 0; g < 200; g++) { b = r.int(6, 15); s = r.int(1, b - 2); if (s < b) { d = lcm(b + s, b - s) * r.int(1, 2); if (d <= 120 && d / (b - s) <= 10) break; } }
        const up = d / (b - s), down = d / (b + s);
        return mcq(r, {
          q: `A boat takes ${fmt(up)} hours to travel ${d} km upstream and ${fmt(down)} hours to return downstream. What is the speed of the boat in still water?`,
          ans: b, bad: [(d / up - d / down) / 2, d / down, d / up, (d / up + d / down) / 2 + 1], f: kmh,
          why: `Upstream speed = ${d}/${fmt(up)} = ${b - s}, downstream speed = ${d}/${fmt(down)} = ${b + s}. Boat speed = average = ${b}.`,
          trap: `the still-water speed is the AVERAGE of the two speeds (the stream is half their difference).`,
          proof: () => { const upSpeed = d / up, downSpeed = d / down; return close((upSpeed + downSpeed) / 2, b) && close((downSpeed - upSpeed) / 2, s); },
        });
      },
      (r) => {
        let b = 12, s = 3, d = 36;
        for (let g = 0; g < 200; g++) { b = r.int(6, 14); s = r.int(1, b - 2); d = lcm(b - s, b + s) * r.int(1, 2); if (d <= 90) break; }
        const T = d / (b - s) + d / (b + s);
        return mcq(r, {
          q: `A motorboat whose speed in still water is ${b} km/h makes a round trip of ${d} km each way along a river and takes ${fmt(T)} hours in all. What is the speed of the current?`,
          ans: s, bad: [b - s, b / 2, (b - s) / 2 + 1, s + 1], f: kmh,
          why: `Round trip time = ${d}/(${b} − s) + ${d}/(${b} + s). Testing s = ${s}: ${d}/${b - s} + ${d}/${b + s} = ${fmt(T)} h ✓.`,
          trap: `the boat is slowed upstream and sped up downstream by the same current, but the times do not cancel.`,
          proof: () => close(d / (b - s) + d / (b + s), T, 1e-9) && s > 0 && s < b,
        });
      },
    ],
    Hard: [
      (r) => {
        const [p, q] = r.pick([[4, 3], [5, 3], [3, 2], [5, 4]]), b = (p + q) * r.int(2, 5), s = (b * (p - q)) / (p + q);
        return mcq(r, {
          q: `A rower can row ${p} km downstream in the same time as ${q} km upstream. If his speed in still water is ${b} km/h, what is the speed of the stream?`,
          ans: s, bad: [b / p, b - s, (b * q) / p, s * 2], f: kmh,
          why: `Equal times means speeds are in the ratio of distances: (${b} + s):(${b} − s) = ${p}:${q} → s = ${b}×(${p} − ${q})/(${p} + ${q}) = ${s}.`,
          trap: `same time → distance is proportional to speed, so the speeds are in the ratio ${p}:${q}.`,
          proof: () => close((b + s) / (b - s), p / q, 1e-9),
        });
      },
      (r) => {
        const k = r.pick([2, 3, 4]), s = 3 * r.int(2, 6), b = (s * (k + 1)) / (k - 1);
        return mcq(r, {
          q: `A boat takes ${k} times as long to go a certain distance upstream as to come back downstream. If the stream flows at ${s} km/h, what is the speed of the boat in still water?`,
          ans: b, bad: [s * k, s * (k - 1), s * (k + 1), (b + s) / 2], f: kmh,
          why: `Time ratio = ${k} means (b + s)/(b − s) = ${k} → b = s(${k} + 1)/(${k} − 1) = ${b}.`,
          trap: `${k} times the TIME means ${k} times the speed in the OPPOSITE direction.`,
          proof: () => close((b + s) / (b - s), k, 1e-9),
        });
      },
    ],
  },

  "races-and-games": {
    Medium: [
      (r) => {
        const x = r.pick([40, 50, 100, 20]), y = r.pick([25, 50, 20, 10]);
        const vB = (1000 - x) / 1000, vC = (vB * (500 - y)) / 500, cRun = 1000 * vC, beat = 1000 - cRun;
        return mcq(r, {
          q: `In a 1000 m race, Arjun beats Bala by ${x} m. In a 500 m race, Bala beats Chetan by ${y} m. If all run at constant speeds, by how many metres does Arjun beat Chetan in a 1000 m race?`,
          ans: beat, bad: [x + y, x + 2 * y, x + y * 2 - 10, 1000 - (1000 - x - y)], f: (v) => `${v} m`,
          why: `Bala runs ${1000 - x} when Arjun runs 1000. Chetan runs ${500 - y} when Bala runs 500, so while Arjun runs 1000, Chetan covers ${1000 - x} × ${500 - y}/500 = ${fmt(cRun)}. Margin = ${fmt(beat)} m.`,
          trap: `the two margins are in different race lengths (1000 m and 500 m) and cannot just be added.`,
          proof: () => { let a = 0, b = 0, c = 0; const sa = 1, sb = vB, sc = vC; while (a < 1000) { a += sa; b += sb; c += sc; } return close(1000 - c, beat, 1e-6) && b > 0; },
        });
      },
      (r) => {
        const [tA, tB] = r.pick([[12, 15], [16, 20], [20, 25], [18, 24]]), L = r.pick([100, 200, 400]);
        const beat = L - (L * tA) / tB;
        return mcq(r, {
          q: `Aarav runs ${L} m in ${tA} seconds and Bhavna runs the same ${L} m in ${tB} seconds. If they race over ${L} m, by how many metres does Aarav win?`,
          ans: beat, bad: [tB - tA, ((tB - tA) * L) / tA, L - (L * tB) / tA, ((tB - tA) / tB) * 100], f: (v) => `${v} m`,
          why: `When Aarav finishes in ${tA} s, Bhavna has run ${L} × ${tA}/${tB} = ${(L * tA) / tB} m. Margin = ${beat} m.`,
          trap: `the winning margin is a DISTANCE, not the ${tB - tA}-second time difference.`,
          proof: () => { const vb = L / tB; return close(L - vb * tA, beat, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const [a, b] = r.pick([[12, 18], [10, 15], [20, 30], [8, 12], [15, 25]]);
        const t = lcm(a, b);
        return mcq(r, {
          q: `Two joggers start together from the same point on a circular track at 6:00 AM. Isha completes a lap every ${a} minutes and Kavya every ${b} minutes, both running in the same direction at steady speeds. At what time will they next be together at the starting point?`,
          ans: clock(360 + t), bad: [clock(360 + a * b), clock(360 + gcd(a, b)), clock(360 + a + b), clock(360 + t * 2)],
          why: `They are at the start together when the time is a multiple of both ${a} and ${b}: LCM(${a}, ${b}) = ${t} min → ${clock(360 + t)}.`,
          trap: `use the LCM of the lap times, not their product or sum.`,
          proof: () => { let m = 1; while (!(m % a === 0 && m % b === 0)) m++; return clock(360 + m) === clock(360 + t); },
        });
      },
      (r) => {
        const L = r.pick([400, 500, 600]), v1 = r.int(4, 9), v2 = r.int(3, 8), T = r.pick([203, 257, 307, 407, 503]);
        const cnt = Math.floor(((v1 + v2) * T) / L);
        return mcq(r, {
          q: `Two runners start together from the same point of a ${L} m circular track and run in opposite directions at ${v1} m/s and ${v2} m/s. How many times do they meet in the first ${T} seconds (not counting the start)?`,
          ans: cnt, bad: [cnt + 1, cnt - 1, Math.floor(((v1 - v2 === 0 ? 1 : Math.abs(v1 - v2)) * T) / L), Math.floor((v1 * T) / L)], f: (v) => `${v}`,
          why: `They close the track at ${v1 + v2} m/s, so they meet every ${L}/${v1 + v2} s. In ${T} s the combined distance is ${(v1 + v2) * T} m = ${fmt(((v1 + v2) * T) / L)} laps → ${cnt} full meetings.`,
          trap: `in opposite directions the speeds add; running the same way would use the difference.`,
          proof: () => { let k = 0; while ((k + 1) * L <= (v1 + v2) * T) k++; return k === cnt; },
        });
      },
    ],
  },

  "time-and-work": {
    Medium: [
      (r) => {
        let x = 12, y = 24, d = 4, W = 24, rA = 2, rB = 1, rem = 0, extra = 0;
        for (let g = 0; g < 500; g++) {
          x = r.pick([10, 12, 15, 20, 30]); y = r.pick([15, 20, 24, 30, 40, 60]); if (x === y) continue;
          W = lcm(x, y); rA = W / x; rB = W / y; d = r.int(2, 8);
          rem = W - d * (rA + rB); if (rem <= 0) continue;
          extra = rem / rB; if (Number.isInteger(extra)) break;
        }
        const [a, b] = names(r, 2);
        return mcq(r, {
          q: `${a} can complete a project in ${x} days and ${b} can complete it in ${y} days. They work together for ${d} days, after which ${a} leaves. In how many days in total is the project finished?`,
          ans: d + extra, bad: [(x * y) / (x + y), d + (rem / rA), y - d, d + extra + 2], f: days,
          why: `Let the project be ${W} units: ${a} does ${rA}/day, ${b} does ${rB}/day. Together ${d} days = ${d * (rA + rB)} units; ${rem} remain, which ${b} finishes in ${extra} days. Total = ${d + extra} days.`,
          trap: `after ${a} leaves, only ${b}'s rate (${rB}/day) applies to the remaining ${rem} units.`,
          proof: () => { let done = 0, day = 0; while (done < W) { day++; done += day <= d ? rA + rB : rB; } return day === d + extra; },
        });
      },
      (r) => {
        let ra = 3, rb = 2, rc = 1, W = 60;
        for (let g = 0; g < 800; g++) {
          W = r.pick([60, 120, 180, 240]); ra = r.int(1, 20); rb = r.int(1, 20); rc = r.int(1, 20);
          if (W % (ra + rb) === 0 && W % (rb + rc) === 0 && W % (ra + rc) === 0 && W % (ra + rb + rc) === 0 && ra !== rb && rb !== rc && ra !== rc) break;
        }
        const ab = W / (ra + rb), bc = W / (rb + rc), ac = W / (ra + rc), all = W / (ra + rb + rc);
        return mcq(r, {
          q: `Three printers: A and B together finish a print job in ${ab} minutes, B and C together in ${bc} minutes, and A and C together in ${ac} minutes. How long would all three take working together?`,
          ans: all, bad: [(ab + bc + ac) / 3, (ab * bc * ac) / (ab * bc + bc * ac + ac * ab), ab + bc + ac - all, all + 3], f: mins,
          why: `Adding the three pair-rates counts each printer twice: 2(A+B+C) = 1/${ab} + 1/${bc} + 1/${ac} = ${(W / ab + W / bc + W / ac) / W}. So all three do 1/${all} of the job per minute.`,
          trap: `adding three pair-rates double-counts each machine; halve before inverting.`,
          proof: () => { const sum = (W / ab + W / bc + W / ac) / 2; return close(W / sum, all, 1e-9) && sum === ra + rb + rc; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [p, q] = r.pick([[3, 2], [5, 3], [2, 1], [4, 3], [3, 1], [5, 2]]), T = q * p * r.pick([1, 2, 3]);
        const B = (T * (p + q)) / q, A = (T * (p + q)) / p;
        return mcq(r, {
          q: `On a site, a skilled worker and an apprentice work at rates in the ratio ${p}:${q} (skilled : apprentice). Working together they complete a task in ${T} days. How many days would the apprentice take alone?`,
          ans: B, bad: [A, T * (p + q), (T * p) / q, B - T / 2], f: days,
          why: `Rates are ${p}:${q}. In ${T} days together they do ${(p + q) * T} "efficiency-days" of work; the apprentice does ${q} per day → ${(p + q) * T}/${q} = ${fmt(B)} days.`,
          trap: `higher efficiency means FEWER days; the apprentice takes longer than the pair, not shorter.`,
          proof: () => { const u = 1, ra = p * u, rb = q * u, W = (ra + rb) * T; return close(W / rb, B, 1e-9) && close(W / ra, A, 1e-9); },
        });
      },
      (r) => {
        let x = 10, y = 15, z = 30, W = 30;
        for (let g = 0; g < 300; g++) { x = r.pick([6, 10, 12, 15, 20]); y = r.pick([15, 20, 30, 12, 60]); z = r.pick([30, 60, 20, 40, 24]); if (new Set([x, y, z]).size === 3 && (W = lcm(lcm(x, y), z)) <= 240) break; }
        const ra = W / x, rb = W / y, rc = W / z, S = ra + rb + rc, wage = S * r.pick([100, 150, 200, 300]);
        const share = (wage * rc) / S;
        return mcq(r, {
          q: `Three workers can finish a job alone in ${x}, ${y} and ${z} days respectively. They do the job together and are paid ${inrS(wage)} in total, divided in proportion to the work each does. How much does the third worker (${z} days alone) receive?`,
          ans: share, bad: [wage / 3, (wage * x) / (x + y + z), (wage * z) / (x + y + z), (wage * rc) / (ra + rb)], f: inrS,
          why: `Daily work rates (out of ${W}): ${ra}, ${rb}, ${rc}. Because they all work the same number of days, pay is in the ratio ${ra}:${rb}:${rc}. Third worker = ${wage} × ${rc}/${S} = ${share}.`,
          trap: `pay follows work done, which is proportional to rate (1/days), not to days taken.`,
          proof: () => { const D = W / S; return close((rc * D) / W, rc / S, 1e-12) && close(wage * ((rc * D) / W), share, 1e-6); },
        });
      },
    ],
  },

  "pipes-and-cisterns": {
    Medium: [
      (r) => {
        const [a, b] = r.pick([[10, 15], [12, 18], [6, 9], [20, 30], [8, 12], [15, 20]]);
        const T = (a * b) / (b - a);
        return mcq(r, {
          q: `A water tank is filled by an inlet pipe in ${a} hours and emptied by an outlet pipe in ${b} hours. If both pipes are opened together when the tank is empty, how long will it take to fill?`,
          ans: T, bad: [a + b, (a * b) / (a + b), b - a, T + a], f: hrs,
          why: `Net fill per hour = 1/${a} − 1/${b} = ${b - a}/${a * b}. Time = ${a * b}/${b - a} = ${T} hours.`,
          trap: `the outlet works against the inlet, so subtract the rates.`,
          proof: () => { const W = lcm(a, b), net = W / a - W / b; return close(W / net, T, 1e-9); },
        });
      },
      (r) => {
        const [a, b] = r.pick([[6, 8], [10, 12], [4, 5], [8, 10], [12, 15]]), L = (a * b) / (b - a);
        return mcq(r, {
          q: `A tank normally fills in ${a} hours. Because of a leak at the bottom it takes ${b} hours. If the tank is full and the inlet is closed, how long will the leak take to empty it?`,
          ans: L, bad: [b - a, a + b, b, (a + b) / 2 + L / 4], f: hrs,
          why: `Leak rate = 1/${a} − 1/${b} = ${b - a}/${a * b} per hour, so it empties a full tank in ${a * b}/${b - a} = ${L} hours.`,
          trap: `the extra ${b - a} hours is not the leak's emptying time; compare RATES.`,
          proof: () => { const W = lcm(a, b), leak = W / a - W / b; return close(W / leak, L, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const { a, b, c, W, rA, rB, rC, res } = r.pick(PIPE_CASES);
        return mcq(r, {
          q: `Pipes A and B can fill a tank in ${a} and ${b} hours, and pipe C can empty it in ${c} hours. They are opened one at a time in the order A, B, C, each staying open for one hour before the next opens, repeating in this cycle. How many hours will it take to fill the empty tank?`,
          ans: res, bad: [(a * b * c) / (b * c + a * c - a * b), res + 1, res - 1, Math.floor(res / 3) * 3], f: hrs,
          why: `Take the tank as ${W} units: A adds ${rA}/h, B adds ${rB}/h, C removes ${rC}/h. Each 3-hour cycle nets ${rA + rB - rC}. Following the hour-by-hour fill gives ${fmt(res)} hours.`,
          trap: `the pipes are NOT open together, so you cannot use the combined rate 1/a + 1/b − 1/c.`,
          proof: () => { let cum = 0, k = 0; while (cum < W * 120 && k < 120000) { const hour = Math.floor(k / 120), rate = hour % 3 === 0 ? rA : hour % 3 === 1 ? rB : -rC; cum += rate; k++; } return Math.abs(k / 120 - res) <= 1 / 120 + 1e-9; },
        });
      },
      (r) => {
        let x = 20, d = 10, T = 12;
        for (let g = 0; g < 800; g++) { x = r.int(6, 60); d = r.int(2, 20); const num = x * (x + d), den = 2 * x + d; if (num % den === 0 && num / den >= 4) { T = num / den; break; } }
        return mcq(r, {
          q: `Two taps together fill a cistern in ${T} hours. The slower tap alone takes ${d} hours longer than the faster tap alone. How long does the slower tap take to fill the cistern by itself?`,
          ans: x + d, bad: [x, T + d, 2 * T, x + d + 5], f: hrs,
          why: `Let the faster tap take x hours: 1/x + 1/(x + ${d}) = 1/${T}. This gives x = ${x}, so the slower tap takes ${x + d} hours.`,
          trap: `the answer asks for the SLOWER tap, which is ${d} hours more than the faster one.`,
          proof: () => close(1 / x + 1 / (x + d), 1 / T, 1e-9),
        });
      },
    ],
  },

  "chain-rule-and-variation": {
    Medium: [
      (r) => {
        let M = 12, D = 20, H = 8, Wk = 90, M2 = 18, H2 = 6, W2 = 135, D2 = 0;
        for (let g = 0; g < 800; g++) {
          M = r.pick([6, 8, 12, 15, 20]); D = r.pick([10, 12, 15, 20, 24]); H = r.pick([6, 8, 9]); Wk = r.pick([60, 90, 120]);
          M2 = r.pick([9, 10, 16, 18, 24, 30]); H2 = r.pick([4, 6, 8, 10, 12]); W2 = r.pick([90, 120, 135, 180, 240]);
          D2 = (D * M * H * W2) / (Wk * M2 * H2);
          if (Number.isInteger(D2) && D2 !== D && D2 > 2 && D2 < 80) break;
        }
        return mcq(r, {
          q: `${M} workers working ${H} hours a day can build ${Wk} metres of a boundary wall in ${D} days. How many days will ${M2} workers, working ${H2} hours a day, need to build ${W2} metres of the same wall?`,
          ans: D2, bad: [(D * M * Wk) / (M2 * W2), (D * M2 * H2 * W2) / (M * H * Wk), (D * W2) / Wk, D2 + 3], f: days,
          why: `Man-hours per metre = ${M}×${H}×${D}/${Wk}. New job needs ${W2} × that = ${(M * H * D * W2) / Wk} man-hours; ${M2} workers × ${H2} h = ${M2 * H2} per day → ${D2} days.`,
          trap: `more workers or longer hours REDUCE the days; more wall INCREASES them.`,
          proof: () => close(((M * H * D) / Wk) * W2, D2 * M2 * H2, 1e-9),
        });
      },
      (r) => {
        let N = 400, Dd = 31, dd = 28, m = 100, left = 0;
        for (let g = 0; g < 800; g++) {
          N = r.pick([300, 400, 600, 800, 1200]); Dd = r.pick([30, 31, 40, 45, 60]); dd = r.int(5, Dd - 3); m = r.pick([100, 150, 200, 300, 400]); if (m >= N) continue;
          const food = (Dd - dd) * N; if (food % (N - m) === 0) { left = food / (N - m); break; }
        }
        return mcq(r, {
          q: `A camp of ${N} soldiers has enough food for ${Dd} days. After ${dd} days, ${m} soldiers leave the camp. For how many more days will the remaining food last the soldiers who stay?`,
          ans: left, bad: [Dd - dd, ((Dd - dd) * N) / m, (Dd * N) / (N - m) - dd, left + 2], f: days,
          why: `Remaining food = ${Dd - dd} days × ${N} soldiers = ${(Dd - dd) * N} soldier-days. With ${N - m} soldiers it lasts ${(Dd - dd) * N}/${N - m} = ${left} days.`,
          trap: `the food does not run out in ${Dd - dd} days any more, because fewer people are eating it.`,
          proof: () => { let food = (Dd - dd) * N, day = 0; while (food >= N - m) { food -= N - m; day++; } return day === left && food === 0; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [a, b] = r.pick([[1, 2], [2, 3], [1, 3], [3, 5], [1, 4]]), c = r.pick([2, 3, 5]), w = (a + b) * r.int(1, 3);
        const Vf = c * w * w, loss = Vf - c * ((a * w) / (a + b)) ** 2 - c * ((b * w) / (a + b)) ** 2;
        return mcq(r, {
          q: `The value of a gemstone is proportional to the square of its weight. A stone weighing ${w} carats is worth ${inrS(Vf)}. It breaks into two pieces whose weights are in the ratio ${a}:${b}. What is the loss in value due to the break?`,
          ans: loss, bad: [Vf / 2, Vf - (Vf * (a * a + b * b)) / (a + b), (Vf * 2 * a * b) / ((a + b) ** 2) + 5, Vf * (a * b) / (a + b)], f: inrS,
          why: `Pieces weigh ${(a * w) / (a + b)} and ${(b * w) / (a + b)} carats. Value = k·weight² with k = ${c}: ${c * ((a * w) / (a + b)) ** 2} + ${c * ((b * w) / (a + b)) ** 2}. Loss = ${Vf} − that = ${loss}.`,
          trap: `value is NOT proportional to weight, so the two pieces' values do not add back to the original.`,
          proof: () => { const w1 = (a * w) / (a + b), w2 = (b * w) / (a + b); return close(w1 + w2, w) && close(c * w * w - c * w1 * w1 - c * w2 * w2, loss, 1e-6); },
        });
      },
      (r) => {
        const k = r.pick([2, 3, 4, 5]), z0 = r.pick([2, 3, 4]), x0 = z0 * r.int(2, 4), z1 = r.pick([2, 3, 6]), x1 = z1 * r.int(2, 5);
        const y0 = (k * x0) / z0, y1 = (k * x1) / z1;
        return mcq(r, {
          q: `The running cost y of a machine varies directly with the number of units x it produces and inversely with the number of operators z. When x = ${x0} and z = ${z0}, y = ${y0}. Find y when x = ${x1} and z = ${z1}.`,
          ans: y1, bad: [(y0 * x1) / x0, y0 * (x1 / x0) * (z1 / z0), (y0 * z0 * x1) / (z1 * x0) * 2 - 1, y1 + k], f: (v) => `${v}`,
          why: `y = k·x/z. From the first case k = ${y0}×${z0}/${x0} = ${k}. Then y = ${k}×${x1}/${z1} = ${y1}.`,
          trap: `y varies inversely with z, so a bigger z lowers y.`,
          proof: () => close((y0 * z0) / x0, k) && close((k * x1) / z1, y1),
        });
      },
    ],
  },
};

interface PipeCase { a: number; b: number; c: number; W: number; rA: number; rB: number; rC: number; res: number }
const PIPE_CASES: PipeCase[] = (() => {
  const out: PipeCase[] = [];
  for (const a of [6, 8, 10, 12, 15, 20]) for (const b of [10, 12, 15, 20, 30]) for (const c of [12, 15, 20, 24, 30, 40]) {
    const W = lcm(lcm(a, b), c), rA = W / a, rB = W / b, rC = W / c;
    if (rA + rB - rC <= 0) continue;
    let cum = 0, h = 0, res = -1;
    while (h < 300) { const delta = h % 3 === 0 ? rA : h % 3 === 1 ? rB : -rC; if (delta > 0 && cum + delta >= W) { res = h + (W - cum) / delta; break; } cum += delta; h++; }
    if (res > 0 && (res * 2) % 1 === 0) out.push({ a, b, c, W, rA, rB, rC, res });
  }
  return out;
})();

function inrS(x: number) { return `₹${fmt(x)}`; }
