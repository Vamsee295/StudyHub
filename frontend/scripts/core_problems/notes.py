# Teaching notes for core problems, keyed by slug: read by build-core-problems.py (exec'd after the topic files).
#   examples: one beginner-friendly explanation per visible example, in order (the build checks the count)
#   edge:     cases worth thinking about before submitting
#   desc:     a clearer statement; only where the original was ambiguous, and never changing what is asked
# Started 2026-12-07 with the daily questions for 7 Dec 2026 - 5 Jan 2027. Concrete claims in "edge" are checked
# against the reference solutions by scripts/check-core-notes.py.

NOTES = {
    "cycle-undirected": dict(
        desc=[
            "You are given an undirected graph with n vertices numbered 0 to n - 1. edges[i] = [u, v] means there is an edge between u and v that you can travel in both directions.",
            "Return true if the graph contains a cycle: a path that starts and ends at the same vertex without using any edge twice. Otherwise return false.",
            "The graph does not have to be connected: it can be made of several separate pieces.",
        ],
        examples=[
            "Edges 0-1, 1-2 and 2-0 form a triangle: start at 0, go to 1, then 2, and the edge 2-0 brings you back to 0 without reusing an edge. That loop is a cycle, so the answer is true. (Vertex 3 just hangs off vertex 2 and isn't part of it.)",
            "The edges 0-1, 1-2, 2-3 form a straight line. Every edge leads to a vertex you haven't seen yet, so the only way back to where you started is to walk the same edges back, which doesn't count. No cycle: false.",
        ],
        edge=[
            "A single vertex with no edges has no cycle.",
            "With several separate pieces, a cycle in any one of them counts, so start a search from every unvisited vertex, not just vertex 0.",
            "In a DFS, the edge back to the vertex you just came from is not a cycle. That is why you remember each vertex's parent.",
        ],
    ),
    "alternating-bits": dict(
        desc=["Write n in binary. Return true if every two neighbouring bits are different (like 1010), otherwise false."],
        examples=[
            "5 in binary is 101. Its neighbours are 1-0 and 0-1, and each pair is different, so the answer is true.",
            "7 in binary is 111. The first two bits are both 1, so neighbours are not always different: false.",
        ],
        edge=[
            "n = 1 is binary 1: a single bit has no neighbour to clash with, so the answer is true.",
            "Only the bits up to the highest 1 matter; the leading zeros in front of it are ignored.",
        ],
    ),
    "running-sum": dict(
        examples=[
            "Add as you go: 1, then 1 + 2 = 3, then 3 + 3 = 6, then 6 + 4 = 10. So the result is [1, 3, 6, 10].",
            "Each step adds another 1 to the total so far: 1, 2, 3, 4, 5.",
        ],
        edge=[
            "An array with one element: the running sum is just that element.",
            "Each answer only needs the answer before it, so one pass is enough; there is no need to add up from the start every time.",
        ],
    ),
    "best-time-stock-iii": dict(
        desc=["prices[i] is the price of a stock on day i. You may complete at most two transactions, where a transaction is buying one share and later selling it. You can't hold two shares at once, so you must sell before you buy again. Return the maximum total profit (0 if no trade makes money)."],
        examples=[
            "Buy at 0 (day 4) and sell at 3 (day 6) for a profit of 3. Then buy at 1 (day 7) and sell at 4 (day 8) for another 3. Total 3 + 3 = 6, and no pair of trades does better.",
            "The price only rises, so one trade from 1 to 5 earns 4. Splitting it into two trades (say 1 to 3, then 3 to 5) still earns 4, because the total rise is the same.",
        ],
        edge=[
            "If prices only go down, don't trade at all: the answer is 0.",
            "\"At most two\" means one transaction, or none, is allowed when that is best.",
            "You must sell before buying again; two trades can't overlap.",
        ],
    ),
    "ugly-number-ii": dict(
        examples=[
            "The ugly numbers in order are 1, 2, 3, 4, 5, 6, 8, 9, 10, 12. Numbers like 7 and 11 are skipped because they have another prime factor. The 10th one is 12.",
            "The sequence starts at 1, which counts as ugly by definition, so the 1st ugly number is 1.",
        ],
        edge=[
            "n = 1: the answer is 1.",
            "With the three-pointer method the same number can come up twice (6 = 2 x 3 = 3 x 2). Move every pointer that produced it, or 6 will appear twice in your list.",
        ],
    ),
    "richest-customer-wealth": dict(
        desc=["accounts[i][j] is the amount of money customer i has in bank j. A customer's wealth is the total across all their banks. Return the wealth of the richest customer."],
        examples=[
            "Customer 0 has 1 + 2 + 3 = 6 and customer 1 has 3 + 2 + 1 = 6. Both have 6, so the richest wealth is 6.",
            "The totals are 1 + 5 = 6, 7 + 3 = 10 and 3 + 5 = 8. The largest is 10.",
        ],
        edge=[
            "Several customers can tie; you return the amount, not who has it.",
            "With a single customer, their total is the answer.",
        ],
    ),
    "self-dividing-numbers": dict(
        examples=[
            "1 to 9 always qualify, since a one-digit number divides itself. 10 and 20 contain a 0, so they are out. 11, 12, 15 and 22 work (for example 12 divides by 1 and by 2). Others fail, like 13, which isn't divisible by 3.",
            "48 divides by 4 and by 8, and 55, 66 and 77 divide by their repeated digit. Every other number from 47 to 85 fails a digit: for example 84 isn't divisible by 8.",
        ],
        edge=[
            "Any number with a 0 digit is out, because you can't divide by 0.",
            "Both left and right are included in the range.",
        ],
    ),
    "min-start-value": dict(
        examples=[
            "Add the numbers one by one from 0: -3, -1, -4, 0, 2. The lowest point is -4, so you need start - 4 >= 1, which means start = 5. Check: starting at 5 the totals are 2, 4, 1, 5, 7, never below 1. Starting at 4 they would dip to 0.",
            "The running total only goes up, so it never drops below the start. The start must be positive anyway, so the smallest choice is 1.",
        ],
        edge=[
            "If every number is positive, the answer is 1, the smallest positive start.",
            "The answer is never below 1, even when the totals never go down.",
        ],
    ),
    "sort-colors": dict(
        examples=[
            "There are two 0s, two 1s and two 2s, so in order the array is [0, 0, 1, 1, 2, 2].",
            "One of each colour: [0, 1, 2].",
        ],
        edge=[
            "All one colour, like [1, 1, 1]: nothing needs to move.",
            "Some colours can be missing entirely, for example no 1s at all.",
            "A simple first step: count the 0s, 1s and 2s, then write them back in order. The one-pass method is the follow-up.",
        ],
    ),
    "swap-kth-nodes": dict(
        examples=[
            "The 2nd node from the start holds 2 and the 2nd node from the end holds 4. Swap those two values: [1, 4, 3, 2, 5].",
            "The list has 10 nodes. The 5th from the start holds 7, and the 5th from the end is the 6th node, which holds 8. Swapping them gives [7, 9, 6, 6, 8, 7, 3, 0, 9, 5].",
        ],
        edge=[
            "In an odd-length list, the k-th node from both ends can be the same middle node; swapping it with itself changes nothing.",
            "k = 1 swaps the first and last values.",
            "You only swap values, so the links between nodes stay as they are.",
        ],
    ),
    "reverse-bits": dict(
        examples=[
            "43261596 as 32 bits is 00000010100101000001111010011100. Read it backwards and you get 00111001011110000010100101000000, which is 964176192.",
            "0 is 32 zeros, and reversed it is still 32 zeros: 0.",
        ],
        edge=[
            "Leading zeros count: always reverse all 32 bits, not just the bits up to the highest 1.",
        ],
    ),
    "min-bit-flips": dict(
        desc=["A bit flip changes one binary digit from 0 to 1 or from 1 to 0. Return the minimum number of flips that turn start into goal."],
        examples=[
            "10 is 1010 and 7 is 0111. Compare position by position: 1/0 differ, 0/1 differ, 1/1 match, 0/1 differ. Three positions differ, so 3 flips.",
            "3 is 011 and 4 is 100: all three positions differ, so 3 flips.",
        ],
        edge=[
            "start == goal needs 0 flips.",
            "Line the numbers up from the right and pad the shorter one with leading zeros. start ^ goal has a 1 exactly where they differ, so count its 1s.",
        ],
    ),
    "majority-element": dict(
        examples=[
            "There are 3 elements, so the majority needs more than 1.5, which means at least 2. The value 3 appears twice: 3.",
            "There are 7 elements, so it needs at least 4. The value 2 appears 4 times and 1 only 3 times: 2.",
        ],
        edge=[
            "One element is a majority on its own.",
            "\"More than n / 2\" means strictly more than half; the problem promises such a value exists.",
        ],
    ),
    "zero-filled-subarrays": dict(
        desc=["Return the number of subarrays (contiguous, non-empty slices of nums) that contain only 0s."],
        examples=[
            "There are two runs of two zeros. Each run of two gives 3 zero-only subarrays: the first [0], the second [0], and [0, 0]. Two runs: 3 + 3 = 6.",
            "A run of three zeros gives 3 + 2 + 1 = 6: three of length 1, two of length 2, one of length 3. A run of two gives 3 more. Total 9.",
        ],
        edge=[
            "No zeros at all: 0.",
            "A run that ends at the last element still counts, so don't forget to add the final run after the loop.",
            "Shortcut: a run of r zeros gives r(r + 1)/2 subarrays, or simply add the current run length at every zero.",
        ],
    ),
    "count-primes": dict(
        examples=[
            "The primes below 10 are 2, 3, 5 and 7, so the answer is 4.",
            "There are no primes below 0, so the answer is 0.",
        ],
        edge=[
            "n = 0, 1 or 2: the answer is 0, because 2 itself is not less than 2.",
            "\"Strictly less than n\" means n itself never counts, even when it is prime.",
        ],
    ),
    "coin-change": dict(
        examples=[
            "5 + 5 + 1 = 11 uses 3 coins. Two coins can make at most 5 + 5 = 10, so 3 is the fewest.",
            "With only 2s you can make 2, 4, 6 and so on, but never an odd amount like 3. The answer is -1.",
        ],
        edge=[
            "amount = 0 needs 0 coins.",
            "Always taking the biggest coin can fail. With coins [1, 3, 4] and amount 6, greedy takes 4 + 1 + 1 (3 coins), but 3 + 3 uses only 2. That is why this needs dynamic programming.",
        ],
    ),
    "flip-invert-image": dict(
        examples=[
            "Row by row: [1, 1, 0] flips to [0, 1, 1], then inverts to [1, 0, 0]. [1, 0, 1] reads the same backwards and inverts to [0, 1, 0]. [0, 0, 0] becomes [1, 1, 1].",
            "Same two steps on each row. For example, [1, 1, 0, 0] flips to [0, 0, 1, 1] and inverts back to [1, 1, 0, 0].",
        ],
        edge=[
            "In an odd-length row the middle value stays in place but still gets inverted.",
            "A row that reads the same backwards, like [1, 0, 1], only changes by being inverted.",
        ],
    ),
    "spiral-matrix-iii": dict(
        examples=[
            "There is only one row, so the cells inside the grid are visited left to right: (0,0), (0,1), (0,2), (0,3). The spiral also walks outside the grid in between, but those steps aren't recorded.",
            "From (1,4): east 1 step to (1,5); south 1 to (2,5); west 2 to (2,4), (2,3); north 2 to (1,3), (0,3); east 3 to (0,4), (0,5) and one step outside. The runs keep growing (3, 4, 4, 5, ...) until all 5 x 6 = 30 cells are listed.",
        ],
        edge=[
            "Steps outside the grid still count toward a run's length; just don't record those cells.",
            "Stop as soon as you have recorded rows x cols cells.",
            "Run lengths go 1, 1, 2, 2, 3, 3, ...: the length grows after every second turn.",
        ],
    ),
    "find-the-difference": dict(
        examples=[
            "Every letter of \"abcd\" also appears in \"abcde\"; the one left over is \"e\".",
            "s is empty, so the only letter in t is the extra one: \"y\".",
        ],
        edge=[
            "The extra letter can repeat one already in s (s = \"a\", t = \"aa\" gives \"a\"), so compare counts, not just whether a letter appears.",
            "t is shuffled, so the extra letter can be anywhere, not only at the end.",
        ],
    ),
    "longest-common-prefix": dict(
        examples=[
            "\"f\" starts all three words, and so does \"fl\". The next letters are o, o and i, which differ, so the answer is \"fl\".",
            "The first letters are d, r and c, already different, so there is no common prefix: \"\".",
        ],
        edge=[
            "With one string, the whole string is the prefix.",
            "Stop at the end of the shortest string; the prefix can't be longer than it.",
        ],
    ),
    "pow-x-n": dict(
        examples=[
            "2^10 = 1024. Fast exponentiation gets there in a few squarings: 2^10 = (2^5)^2, and 2^5 = 2 x (2^2)^2.",
            "2.1^3 = 2.1 x 2.1 x 2.1 = 4.41 x 2.1 = 9.261.",
        ],
        edge=[
            "n = 0 gives 1.",
            "A negative n means a fraction: x^(-n) = 1 / x^n, so 2^-2 = 1/4 = 0.25.",
            "n can be -2^31. Turning that into a positive number overflows an int, so keep the exponent in a long.",
        ],
    ),
    "word-pattern": dict(
        examples=[
            "a matches \"dog\" and b matches \"cat\". Reading along, a b b a gives dog cat cat dog, exactly s: true.",
            "The last a should be \"dog\" again, but the word is \"fish\": false.",
        ],
        edge=[
            "Two letters can't share a word: pattern \"ab\" with s \"dog dog\" is false. That is why you need the second map, word to letter.",
            "If the number of words is different from the pattern's length, the answer is false.",
        ],
    ),
    "remove-nth-from-end": dict(
        examples=[
            "The 2nd node from the end holds 4. Remove it and link 3 straight to 5: [1, 2, 3, 5].",
            "The list has one node and n = 1 removes it, leaving an empty list: [].",
        ],
        edge=[
            "When n equals the list length you remove the head itself. A dummy node in front of the head makes this the same as any other case.",
            "Removing the only node leaves an empty list.",
        ],
    ),
    "prime-set-bits": dict(
        desc=["The set bits of a number are the 1s in its binary form. Count the numbers from left to right (both included) whose number of set bits is a prime number."],
        examples=[
            "6 = 110 (2 set bits), 7 = 111 (3), 8 = 1000 (1), 9 = 1001 (2), 10 = 1010 (2). 2 and 3 are prime but 1 is not, so 6, 7, 9 and 10 count: 4.",
            "10 to 14 have 2, 3, 2, 3 and 3 set bits, all prime. 15 = 1111 has 4, which isn't. That makes 5.",
        ],
        edge=[
            "1 is not prime, so a number with exactly one set bit (1, 2, 4, 8, ...) never counts.",
            "Both ends of the range are included.",
        ],
    ),
    "nth-root": dict(
        examples=[
            "3 x 3 x 3 = 27, so the cube root of 27 is 3.",
            "2^4 = 16 and 3^4 = 81. 69 is in between, so no whole number works: -1.",
        ],
        edge=[
            "m = 1: the answer is 1 for any n.",
            "x^n grows very fast. Stop multiplying as soon as it passes m, or the number will overflow.",
        ],
    ),
    "find-first-occurrence": dict(
        examples=[
            "\"sad\" appears at index 0 and again at index 6. The first one is 0.",
            "\"leeto\" never appears: the closest is \"leetc\", which differs in the last letter. So -1.",
        ],
        edge=[
            "If needle is longer than haystack, the answer is -1.",
            "Return only the first index, even if needle appears several times.",
        ],
    ),
    "max-length-unique-concat": dict(
        desc=["Pick any of the words in arr (keeping their order) and join them into one string. The joined string must not repeat any character. Return the maximum possible length."],
        examples=[
            "\"un\" + \"iq\" = \"uniq\" has 4 distinct letters, and so does \"iq\" + \"ue\" = \"ique\". Any choice that includes both \"un\" and \"ue\" repeats u. The best is 4.",
            "\"cha\" + \"ers\" = \"chaers\" has 6 distinct letters, and so does \"act\" + \"ers\". Adding any other word repeats a letter, so 6 is the best.",
        ],
        edge=[
            "A word that repeats a letter inside itself, like \"aa\", can never be used.",
            "Choosing no words gives length 0, so the answer is never negative.",
        ],
    ),
    "maximum-erasure-value": dict(
        examples=[
            "[2, 4, 5, 6] has no repeats and sums to 17. Including the first 4 would put two 4s in the window, so 17 is the best.",
            "Runs without repeats, like [5, 2, 1] or [1, 2, 5], sum to at most 8.",
        ],
        edge=[
            "If all elements are distinct, the whole array is the answer.",
            "When a value repeats, move the left edge just past its earlier copy, not all the way to the new one.",
        ],
    ),
    "kth-largest": dict(
        examples=[
            "Sorted from largest: 6, 5, 4, 3, 2, 1. The 2nd largest is 5.",
            "Sorted from largest: 6, 5, 5, 4, 3, 3, 2, 2, 1. The two 5s count separately, so the 4th largest is 4.",
        ],
        edge=[
            "Duplicates count separately: in [5, 5] with k = 2 the answer is 5.",
            "k = 1 is the maximum, and k = nums.length is the minimum.",
        ],
    ),
    "strobogrammatic-ii": dict(
        examples=[
            "For one digit, only 0, 1 and 8 look the same upside down (6 turns into 9), so the answer is [\"0\", \"1\", \"8\"].",
            "Two digits must form a pair that rotates into itself: 11, 69, 88 and 96. 00 is left out because of its leading zero.",
        ],
        edge=[
            "\"0\" is allowed only as the whole number when n = 1; otherwise no leading zero.",
            "For an odd n, the middle digit must be 0, 1 or 8, since 6 and 9 change when rotated on their own.",
        ],
    ),
}
