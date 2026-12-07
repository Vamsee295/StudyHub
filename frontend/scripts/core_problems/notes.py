# Teaching notes for core problems, keyed by slug: read by build-core-problems.py (exec'd after the topic files).
#   examples: one beginner-friendly explanation per visible example, in order (the build checks the count)
#   edge:     cases worth thinking about before submitting
#   desc:     a clearer statement; only where the original was ambiguous, and never changing what is asked
#   hints:    step-by-step hints revealed one at a time (observation, then pattern, then the key trick); without
#             them the page nudges towards the topics and then shows the spec's one-line hint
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
    # ---- batch 2: daily questions for 6 Jan - 4 Feb 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "path-minimum-effort": dict(
        examples=[
            "Go 1 -> 3 -> 5 -> 3 -> 5 (down the left column, then along the bottom row). Every step changes the height by 2, so the biggest step is 2. Any path through the 8 has a jump of at least 5, so 2 is the minimum.",
            "Go along the top row and down the right column: 1 -> 2 -> 3 -> 4 -> 5. Every step changes the height by exactly 1, so the effort is 1.",
        ],
        edge=[
            "A grid with a single cell needs no steps, so the effort is 0.",
            "Effort is the largest single step on the path, not the total; a long gentle path can beat a short steep one.",
        ],
    ),
    "reveal-cards-increasing": dict(
        examples=[
            "Simulate with the answer as the deck: reveal 2, move 13 to the bottom; reveal 3, move 11 down; reveal 5, move 17 down; reveal 7, move 13 down; reveal 11, move 17 down; reveal 13; reveal 17. They come out as 2, 3, 5, 7, 11, 13, 17: increasing.",
            "Reveal 1, move 1000 to the bottom (it is the only card left), then reveal 1000. Already increasing.",
        ],
        edge=[
            "A single card is revealed straight away.",
            "Work backwards from positions: simulate the reveal on positions 0..n-1, and the k-th position revealed gets the k-th smallest card.",
        ],
    ),
    "critical-connections": dict(
        examples=[
            "Vertices 0, 1 and 2 form a triangle: removing any one of its edges still leaves another way round. But 3 is only connected through the edge 1-3, so removing it cuts 3 off. The only bridge is [1, 3].",
            "With just two vertices and one edge, removing that edge disconnects them, so [0, 1] is a bridge.",
        ],
        edge=[
            "An edge that is part of any cycle is never a bridge.",
            "In a simple path like 0-1-2, every edge is a bridge.",
            "Write each bridge with the smaller vertex first, and sort the list.",
        ],
    ),
    "rotate-list": dict(
        examples=[
            "Rotating right by 2 moves the last two nodes (4 and 5) to the front: [4, 5, 1, 2, 3].",
            "The list has 3 nodes, so rotating by 3 gives back the same list. That makes k = 4 the same as k = 1: the last node 2 moves to the front, giving [2, 0, 1].",
        ],
        edge=[
            "An empty list stays empty.",
            "When k is a multiple of the length, the list doesn't change. Use k % length so a huge k doesn't mean a huge loop.",
        ],
    ),
    "max-score-split-string": dict(
        examples=[
            "Split as \"0\" | \"11101\": the left part has one 0 and the right part has four 1s, so the score is 1 + 4 = 5. No other split does better.",
            "Split as \"00\" | \"111\": two 0s on the left plus three 1s on the right gives 5.",
        ],
        edge=[
            "Both parts must be non-empty, so you can't put the whole string on one side. For \"00\" the only split is \"0\" | \"0\", which scores 1.",
        ],
    ),
    "count-and-say": dict(
        examples=[
            "The first term is defined as \"1\".",
            "Read each term aloud: \"1\" is one 1, so the next is \"11\"; that is two 1s, so \"21\"; that is one 2 then one 1, so \"1211\".",
        ],
        edge=[
            "Group runs of the same digit: \"111221\" is three 1s, two 2s and one 1, which gives \"312211\".",
        ],
    ),
    "merge-two-trees": dict(
        examples=[
            "Overlay node by node: roots 1 + 2 = 3; left children 3 + 1 = 4; right children 2 + 3 = 5. Below that, 5 only exists in the first tree and 4 and 7 only in the second, so they are copied as they are: [3, 4, 5, 5, 4, null, 7].",
            "Roots 1 + 1 = 2, and the second tree's left child 2 is copied over: [2, 2].",
        ],
        edge=[
            "If one tree is empty, the answer is simply the other tree.",
        ],
    ),
    "sort-k-sorted": dict(
        examples=[
            "Sorted, the values are [2, 3, 5, 6, 8, 9, 10]. Each was at most 3 places from that spot; 2, for example, starts at index 3 and ends at index 0.",
            "Here no value is more than 2 places from its sorted spot, and sorting gives 1 to 10 in order.",
        ],
        edge=[
            "k = 0 means the array is already sorted.",
            "Why a heap of size k + 1 works: the smallest remaining value must be within the next k + 1 elements, so it is always in the heap.",
        ],
    ),
    "binary-subarrays-with-sum": dict(
        examples=[
            "The subarrays that add up to 2 are [1, 0, 1] at the start, [1, 0, 1, 0], [0, 1, 0, 1] and [1, 0, 1] at the end. That is 4.",
            "Every subarray of five 0s sums to 0, and an array of length 5 has 5 + 4 + 3 + 2 + 1 = 15 subarrays.",
        ],
        edge=[
            "goal = 0 counts subarrays made only of 0s, so an array with no 0s gives 0.",
            "Subarrays are contiguous: you can't skip elements.",
        ],
    ),
    "concatenated-binary": dict(
        examples=[
            "1 in binary is \"1\", which is 1.",
            "Join 1, 10 and 11 to get 11011, which is 16 + 8 + 2 + 1 = 27.",
        ],
        edge=[
            "Take the modulo after every step; the joined number gets huge very fast.",
            "Joining i means shifting the total left by i's number of bits: for n = 4 that is 27 shifted by 3 bits plus 4, which is 220.",
        ],
    ),
    "kth-smallest-element": dict(
        examples=[
            "Sorted: 3, 4, 7, 10, 15, 20. The 3rd smallest is 7.",
            "Sorted: 4, 7, 10, 15, 20. The 4th smallest is 15.",
        ],
        edge=[
            "Duplicates count separately: in [2, 2, 1] the 2nd smallest is 2.",
            "k = 1 is the minimum.",
        ],
    ),
    "sort-by-bits": dict(
        examples=[
            "Count the 1 bits: 0 has none; 1, 2, 4 and 8 have one; 3, 5 and 6 have two; 7 has three. Group by that count and sort each group by value: [0, 1, 2, 4, 8, 3, 5, 6, 7].",
            "Every value is a power of two, so each has exactly one 1 bit. They all tie, so they are sorted by value from 1 to 1024.",
        ],
        edge=[
            "When two numbers have the same number of 1 bits, the smaller value goes first.",
        ],
    ),
    "different-ways-parentheses": dict(
        examples=[
            "There are two ways to group: (2 - 1) - 1 = 0 and 2 - (1 - 1) = 2. Sorted: [0, 2].",
            "The five groupings give 2 * (3 - (4 * 5)) = -34, (2 * 3) - (4 * 5) = -14, (2 * (3 - 4)) * 5 = -10, 2 * ((3 - 4) * 5) = -10 and ((2 * 3) - 4) * 5 = 10. Both -10s are kept.",
        ],
        edge=[
            "An expression that is just a number has one result: the number itself.",
            "Different groupings can give the same value; keep every one.",
        ],
    ),
    "xor-l-to-r": dict(
        examples=[
            "3 ^ 4 = 011 ^ 100 = 111, which is 7. Then 7 ^ 5 = 111 ^ 101 = 010, which is 2.",
            "1 ^ 2 = 3, and 3 ^ 3 = 0.",
        ],
        edge=[
            "l = r gives just l.",
            "XOR from 1 to n repeats every 4 numbers (n, 1, n + 1, 0 for n % 4 = 0, 1, 2, 3), which is how you avoid looping over a huge range. 1 ^ 2 ^ 3 ^ 4 = 4.",
        ],
    ),
    "topological-sort": dict(
        examples=[
            "4 and 5 have nothing before them; take the smaller, 4. Next only 5 is free, so take it. That frees 0 and 2: take 0, then 2, which frees 3, which frees 1. Order: [4, 5, 0, 2, 3, 1].",
            "1, 2 and 3 all point at 0, so they go first in increasing order and 0 comes last: [1, 2, 3, 0].",
        ],
        edge=[
            "With no edges, every vertex is free from the start, so the answer is 0, 1, ..., n - 1.",
            "Use a min-heap instead of a plain queue, so you always take the smallest free vertex.",
        ],
    ),
    "height-checker": dict(
        examples=[
            "Sorted, the heights would be [1, 1, 1, 2, 3, 4]. Compared with [1, 1, 4, 2, 1, 3], positions 2, 4 and 5 hold the wrong height: 3.",
            "Sorted is [1, 2, 3, 4, 5], and every position in [5, 1, 2, 3, 4] differs from it: 5.",
        ],
        edge=[
            "Heights already in order give 0.",
        ],
    ),
    "partition-list": dict(
        examples=[
            "The values below 3 are 1, 2, 2 in their original order, and the rest are 4, 3, 5 in theirs. Join them: [1, 2, 2, 4, 3, 5].",
            "Only 1 is below 2, so it goes first: [1, 2].",
        ],
        edge=[
            "If no value (or every value) is below x, the list keeps its order.",
            "Keep the original order inside each part; this is not a sort.",
        ],
    ),
    "grid-game": dict(
        examples=[
            "If robot 1 goes down in column 0, robot 2 can take the top 5 + 4 = 9. Down in column 1 leaves the top 4 or the bottom 1, so robot 2 gets 4. Down in column 2 leaves the bottom 1 + 5 = 6. Robot 1 picks column 1, so robot 2 gets 4.",
            "Down in column 0 leaves robot 2 the top 3 + 1 = 4; column 1 leaves the bottom 8; column 2 leaves the bottom 8 + 5 = 13. The best for robot 1 is column 0, so robot 2 gets 4.",
        ],
        edge=[
            "Robot 1 is not trying to collect the most; it is trying to leave robot 2 the least.",
            "After robot 1 goes down at column i, robot 2 can only take the top cells after i or the bottom cells before i, never both.",
        ],
    ),
    "merge-strings-alternately": dict(
        examples=[
            "Take one letter from each in turn: a, p, b, q, c, r gives \"apbqcr\".",
            "Alternate a, p, b, q; word1 runs out, so the rest of word2, \"rs\", goes at the end: \"apbqrs\".",
        ],
        edge=[
            "If word2 is empty, the answer is just word1.",
        ],
    ),
    "diameter-tree": dict(
        examples=[
            "The longest path is 4 -> 2 -> 1 -> 3 (or 5 -> 2 -> 1 -> 3), which uses 3 edges.",
            "There are two nodes and one edge between them, so the diameter is 1.",
        ],
        edge=[
            "A single node has diameter 0: the answer counts edges, not nodes.",
            "The longest path doesn't have to pass through the root, so track the best path at every node.",
        ],
    ),
    "row-with-max-ones": dict(
        examples=[
            "The rows have 3, 2, 4 and 0 ones. The most is 4, in row 2.",
            "Row 0 has no 1s and row 1 has two, so the answer is 1.",
        ],
        edge=[
            "A matrix with no 1s gives -1.",
            "If rows tie, return the first one.",
        ],
    ),
    "sum-subarray-minimums": dict(
        examples=[
            "The 10 subarrays have minimums 3, 1, 2, 4 (single elements), 1, 1, 2 (pairs), 1, 1 (triples) and 1 (the whole array). Their sum is 17.",
            "Count how many subarrays each value is the minimum of: 3 for 5 of them (every subarray ending at it), 11 for 4, 81 for 2, 94 for 1 and 43 for 3. So 15 + 44 + 162 + 94 + 129 = 444.",
        ],
        edge=[
            "With equal values, count each subarray's minimum only once: use \"less than\" on one side and \"less than or equal\" on the other.",
            "Take the modulo as you add; the sum can get large.",
        ],
    ),
    "projection-area": dict(
        examples=[
            "From the top, all 4 cells have cubes: 4. From the front, the tallest in each column: 3 + 4 = 7. From the side, the tallest in each row: 2 + 4 = 6. Total 4 + 7 + 6 = 17.",
            "One tower of height 2: 1 from the top, 2 from the front and 2 from the side, so 5.",
        ],
        edge=[
            "A cell with 0 cubes adds nothing to the top view.",
        ],
    ),
    "power-of-three": dict(
        examples=[
            "27 = 3 x 3 x 3, so it is a power of three: true.",
            "No power of three is 0 (dividing 0 by 3 never reaches 1): false.",
        ],
        edge=[
            "1 = 3^0 counts as a power of three.",
            "Negative numbers are never powers of three.",
        ],
    ),
    "reverse-pairs": dict(
        examples=[
            "Check each pair where the first number is more than double the second. Both 3s are more than double the last 1 (3 > 2), and that's all: 2 pairs.",
            "The last value is 1, and 4, 3 and 5 are all more than 2 x 1 = 2, which makes 3 pairs. No other pair works.",
        ],
        edge=[
            "\"More than double\" is strict: [2, 1] has no pair, because 2 is not more than 2.",
            "With negatives, double can be smaller: -1 > -2, so [-1, -1] has 1 pair.",
        ],
    ),
    # ---- batch 3: daily questions for 5 Feb - 6 Mar 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "min-recolors": dict(
        examples=[
            "Look at every window of 7 blocks: \"WBBWWBB\", \"BBWWBBW\" and \"BWWBBWB\" each contain 3 whites, and \"WWBBWBW\" has 4. Repainting the 3 whites in the best window gives 7 blacks in a row, so the answer is 3.",
            "\"BB\" already appears (positions 3 and 4), so nothing needs repainting: 0.",
        ],
        edge=[
            "If k equals the length, you have to repaint every white: \"WBW\" with k = 3 needs 2.",
            "Slide the window one step at a time: add the block coming in and drop the one going out, instead of recounting.",
        ],
    ),
    "longest-consecutive": dict(
        examples=[
            "The values 1, 2, 3 and 4 are all present, so they make a run of 4. 100 and 200 stand alone.",
            "Every number from 0 to 8 is present (the second 0 doesn't add anything), so the run is 9 long.",
        ],
        edge=[
            "Duplicates don't make a run longer: [1, 1, 1] gives 1.",
            "An empty array gives 0.",
            "Only start counting at a number whose predecessor is missing; that keeps the whole thing O(n).",
        ],
    ),
    "vowel-strings-in-ranges": dict(
        examples=[
            "The vowel strings are \"aba\", \"ece\", \"aa\" and \"e\" (\"bcb\" isn't). Words 0-2 contain 2 of them, words 1-4 contain 3, and word 1 alone contains 0: [2, 3, 0].",
            "All three words are vowel strings, so each query just counts its words: 3, 2 and 1.",
        ],
        edge=[
            "A one-letter word like \"e\" starts and ends with a vowel, so it counts.",
            "Build a running count once; then each query is one subtraction instead of a loop.",
        ],
    ),
    "word-search": dict(
        examples=[
            "Trace A (top-left) -> B -> C along the top row, down to the C below it, then E and D along the bottom row. Every step goes to a neighbouring cell and no cell is used twice: true.",
            "Start at the S on the right of the middle row, go down to E, then left to the other E: true.",
        ],
        edge=[
            "A cell can't be used twice in one word: \"ABCB\" is false here, because the only B next to that C is the one already used.",
            "Unmark a cell when you backtrack out of it, so other paths can still use it.",
        ],
    ),
    "sum-1-to-n": dict(
        examples=[
            "1 + 2 + 3 + 4 + 5 = 15. With the formula: 5 x 6 / 2 = 15.",
            "The sum of just 1 is 1, and 1 x 2 / 2 = 1.",
        ],
        edge=[
            "Why the formula works: pair the numbers from both ends (1 + 5, 2 + 4, ...). Each pair adds up to n + 1, and there are n / 2 pairs.",
        ],
    ),
    "koko-bananas": dict(
        examples=[
            "At speed 4 the piles take 1, 2, 2 and 3 hours, which is 8 in total: just in time. At speed 3 they'd take 1, 2, 3 and 4 = 10 hours, too slow. So the answer is 4.",
            "There are 5 piles and only 5 hours, so every pile has to be eaten in one hour. That needs a speed of at least the biggest pile: 30.",
        ],
        edge=[
            "The speed never needs to be more than the biggest pile, and never less than 1.",
            "With plenty of hours, speed 1 can be enough: piles [5, 5] in 10 hours gives 1.",
            "Faster speeds always need fewer hours, which is what makes binary search on the speed work.",
        ],
    ),
    "letter-case-permutation": dict(
        examples=[
            "a and b can each be upper or lower case, giving 2 x 2 = 4 strings. Sorted (capital letters come first): A1B2, A1b2, a1B2, a1b2.",
            "Only z can change, so there are two strings: 3Z4 and 3z4.",
        ],
        edge=[
            "Digits never change. A string with no letters has one result: itself.",
            "A string with m letters has 2^m results.",
        ],
    ),
    "simplify-path": dict(
        examples=[
            "The only change is dropping the trailing slash: \"/home\".",
            "The double slash becomes a single one and the trailing slash goes: \"/home/foo\".",
        ],
        edge=[
            "\"..\" at the root stays at the root: \"/../\" becomes \"/\".",
            "\".\" means \"this folder\" and is dropped: \"/a/./b/../../c/\" becomes \"/c\".",
        ],
    ),
    "string-compression": dict(
        examples=[
            "The runs are aa, b, ccccc and aaa, which become a2 b1 c5 a3. \"a2b1c5a3\" (8 characters) is shorter than the original 11, so return it.",
            "Every run has length 1, so the compressed form \"a1b1c1\" is longer than \"abc\". Return the original.",
        ],
        edge=[
            "If the compressed string is the same length, return the original: \"aabb\" stays \"aabb\".",
            "A single run of length 1 or 2 never gets shorter.",
        ],
    ),
    "corporate-flight-bookings": dict(
        examples=[
            "Flight 1 is in the first booking only (10). Flight 2 is in all three (10 + 20 + 25 = 55). Flight 3 is in the second and third (45), and flights 4 and 5 only in the third (25): [10, 55, 45, 25, 25].",
            "Flight 1 gets 10. Flight 2 gets 10 + 15 = 25.",
        ],
        edge=[
            "A flight that no booking covers gets 0.",
            "Instead of adding to every flight in a range, add the seats at the first flight and subtract them after the last; one running sum at the end fills everything in.",
        ],
    ),
    "k-diff-pairs": dict(
        examples=[
            "The value pairs with a difference of 2 are (1, 3) and (3, 5). There are two 1s, but (1, 3) counts once, because pairs are counted by value: 2.",
            "Neighbouring values differ by 1: (1, 2), (2, 3), (3, 4), (4, 5). That makes 4.",
        ],
        edge=[
            "k = 0 needs a value that appears at least twice: [1, 3, 1, 5, 4] has one such value (1), so the answer is 1.",
            "Count pairs of values, not pairs of positions.",
        ],
    ),
    "find-star-center": dict(
        examples=[
            "2 is in every edge, so it is the centre.",
            "1 is in every edge, so it is the centre.",
        ],
        edge=[
            "You only need the first two edges: the centre is the node they share.",
        ],
    ),
    "set-kth-bit": dict(
        examples=[
            "10 is 1010. Bit 2 (worth 4) is 0; setting it gives 1110, which is 14.",
            "15 is 1111, so bit 3 is already 1 and nothing changes: 15.",
        ],
        edge=[
            "Bits are counted from 0 at the right, so bit 0 is the ones place.",
            "If the bit is already 1, OR leaves the number unchanged.",
        ],
    ),
    "zero-one-knapsack": dict(
        examples=[
            "All three items weigh 1 + 2 + 3 = 6, which is exactly the capacity, so take them all: 10 + 15 + 40 = 65.",
            "Only the last item (weight 1, value 3) or the first (weight 4, value 1) fits; both together weigh 5. Take the more valuable one: 3.",
        ],
        edge=[
            "A capacity of 0 fits nothing, so the value is 0.",
            "Each item can be taken only once. In the one-row DP, loop the capacity downwards so an item isn't counted twice.",
        ],
    ),
    "find-town-judge": dict(
        examples=[
            "Person 1 trusts person 2, and person 2 trusts nobody. So 2 is trusted by everyone else and trusts no one: 2.",
            "Both 1 and 2 trust 3, and 3 trusts nobody: the judge is 3.",
        ],
        edge=[
            "With one person and no trust at all, that person is the judge (1).",
            "If the candidate trusts anyone, there is no judge: n = 2 with trust both ways gives -1.",
        ],
    ),
    "combination-sum": dict(
        examples=[
            "2 + 2 + 3 = 7 (reusing 2 is allowed) and 7 on its own. Those are the only two: [[2, 2, 3], [7]].",
            "2 + 2 + 2 + 2, 2 + 3 + 3 and 3 + 5 all make 8.",
        ],
        edge=[
            "If no combination works, return an empty list: candidates [2] can't make 3.",
            "Keep each combination in ascending order (go from a start index), so the same set isn't listed twice in a different order.",
        ],
    ),
    "maximum-product-subarray": dict(
        examples=[
            "2 x 3 = 6. Any subarray with the -2 in it is negative or smaller, and [4] on its own is only 4. So 6.",
            "Every subarray either contains the 0 (product 0) or is a single negative number. The best is 0.",
        ],
        edge=[
            "Two negatives make a positive: [-2, -3] gives 6.",
            "That's why you track the smallest product as well: multiplied by a negative number, it can become the largest.",
        ],
    ),
    "remove-outermost-parentheses": dict(
        examples=[
            "Split into primitive groups \"(()())\" and \"(())\". Removing each group's outer pair leaves \"()()\" and \"()\", so the result is \"()()()\".",
            "The groups are \"(()())\", \"(())\" and \"(()(()))\". Without their outer pairs they become \"()()\", \"()\" and \"()(())\": \"()()()()(())\".",
        ],
        edge=[
            "\"()\" on its own becomes the empty string.",
            "Track depth: skip a \"(\" that opens at depth 0 and a \")\" that brings the depth back to 0.",
        ],
    ),
    "h-index": dict(
        examples=[
            "Sorted from most cited: 6, 5, 3, 1, 0. Three papers have at least 3 citations, but there aren't four with at least 4. So h = 3.",
            "Sorted: 3, 1, 1. At least one paper has 1 or more citations, but only one paper has 2 or more. So h = 1.",
        ],
        edge=[
            "If no paper is cited, h = 0.",
        ],
    ),
    "majority-element-ii": dict(
        examples=[
            "There are 3 numbers, so a value needs more than 1 appearance. Only 3 appears twice: [3].",
            "With one number, it appears more than 1/3 of the time on its own: [1].",
        ],
        edge=[
            "At most two values can appear more than n / 3 times.",
            "There can be none: [1, 2, 3] gives an empty list.",
        ],
    ),
    "subtree-of-another": dict(
        examples=[
            "The node 4 has children 1 and 2, exactly like subRoot: true.",
            "Here node 2 has an extra child 0, so the subtree under 4 isn't identical to subRoot: false.",
        ],
        edge=[
            "It has to match all the way down to the leaves; matching only the top part isn't enough.",
            "A tree counts as a subtree of itself, and a single leaf node can be a subtree.",
        ],
    ),
    "number-of-good-pairs": dict(
        examples=[
            "1 appears three times, which gives 3 pairs; 3 appears twice, which gives 1 pair. Total 4.",
            "Four 1s give 4 x 3 / 2 = 6 pairs.",
        ],
        edge=[
            "All different values give 0.",
            "A value seen c times so far adds c new pairs when it shows up again.",
        ],
    ),
    "transpose-matrix": dict(
        examples=[
            "Rows become columns: the first row 1, 2, 3 becomes the first column. Result [[1, 4, 7], [2, 5, 8], [3, 6, 9]].",
            "A 2 x 3 matrix becomes 3 x 2: [[1, 4], [2, 5], [3, 6]].",
        ],
        edge=[
            "If the matrix isn't square, the shape changes: one row [[1, 2]] becomes the column [[1], [2]].",
        ],
    ),
    "dijkstra": dict(
        examples=[
            "From vertex 2: vertex 1 is 3 away. Vertex 0 is 6 away directly, but going through 1 costs only 3 + 1 = 4. So [4, 3, 0].",
            "From vertex 0, vertex 1 is reached by the single edge of weight 9: [0, 9].",
        ],
        edge=[
            "A vertex you can't reach gets -1.",
            "The source is always at distance 0.",
            "The shortest path may use more edges than the direct one, as in Example 1.",
        ],
    ),
    "min-coins-greedy": dict(
        examples=[
            "Take the biggest that fits each time: 20 (leaves 23), 20 (leaves 3), 2 (leaves 1), 1. So [20, 20, 2, 1].",
            "There is no 1000 note in this list, so two 500s: [500, 500].",
        ],
        edge=[
            "An amount of 0 needs nothing: an empty list.",
            "Greedy works here only because these denominations are designed that way; for coins like [1, 3, 4] it can fail.",
        ],
    ),
    "matrix-chain": dict(
        examples=[
            "The matrices are 2x1, 1x3 and 3x4. Doing the last two first costs 1 x 3 x 4 = 12, then 2 x 1 x 4 = 8, total 20. Doing the first two first would cost 6 + 24 = 30. So 20.",
            "The matrices are 1x2, 2x3, 3x4 and 4x3. Multiplying from the left keeps the 1-row matrix in front: 6 + 12 + 12 = 30, the cheapest order.",
        ],
        edge=[
            "Multiplying an a x b by a b x c matrix costs a x b x c multiplications.",
            "The order changes the cost but not the result, so try every split point.",
        ],
    ),
    "house-robber-ii": dict(
        examples=[
            "The first and last houses are neighbours in the circle, so you can't take both 2s. Take the 3: 3.",
            "Take houses 0 and 2: 1 + 3 = 4. They aren't neighbours, and the circle doesn't matter because the last house isn't taken.",
        ],
        edge=[
            "With one house, take it.",
            "Solve the straight-line version twice, once without the first house and once without the last, and take the better answer.",
        ],
    ),
    # ---- batch 4: daily questions for 7 Mar - 5 Apr 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "swap-without-temp": dict(
        examples=[
            "a = 5 ^ 9 = 12, then b = 9 ^ 12 = 5, then a = 12 ^ 5 = 9. The values have swapped: [9, 5].",
            "The same three XORs turn (0, 1) into (1, 0): [1, 0].",
        ],
        edge=[
            "Equal values work too: (7, 7) stays (7, 7).",
            "It works because x ^ x = 0 and x ^ 0 = x, so each XOR \"cancels\" one of the values.",
        ],
    ),
    "count-complete-nodes": dict(
        examples=[
            "The tree has 6 nodes. The fast way: the left subtree (2, 4, 5) is perfect, so it has 2^2 - 1 = 3 nodes without visiting them; the right subtree has 2 more, plus the root: 1 + 3 + 2 = 6.",
            "An empty tree has 0 nodes.",
        ],
        edge=[
            "A perfect tree of height h has 2^h - 1 nodes, so [1, 2, 3] has 3.",
            "If the leftmost and rightmost depths match, the subtree is perfect and you can skip counting it.",
        ],
    ),
    "min-cost-hire-workers": dict(
        examples=[
            "Everyone in a group is paid at the same rate per unit of quality, and that rate must satisfy the most demanding worker (highest wage / quality). Workers 0 and 2 have ratios 7 and 6, so the rate is 7 and they cost 7 x (10 + 5) = 105. Every other pair costs more.",
            "Workers 0, 2 and 3 have ratios 4/3, 0.2 and 0.2, so the rate is 4/3. Their qualities add up to 3 + 10 + 10 = 23, so the pay is 23 x 4/3 = 30.66667.",
        ],
        edge=[
            "The answer is a decimal, because pay is quality times a fractional rate.",
            "For each worker taken as the one setting the rate, pair them with the smallest qualities among workers with a lower or equal ratio.",
        ],
    ),
    "delete-at-position": dict(
        examples=[
            "Index 2 holds 3. Link 2 straight to 4: [1, 2, 4].",
            "Index 0 is the head, so the new head is the second node: [2, 3, 4].",
        ],
        edge=[
            "Deleting the last node: [1, 2] at index 1 gives [1].",
            "Deleting the only node leaves an empty list.",
        ],
    ),
    "distinct-subsequences": dict(
        examples=[
            "s has three b's and t needs two of them; everything else is forced. Choosing 2 of the 3 b's can be done in 3 ways.",
            "Pick a b, then a later a, then a later g. The b's are at 0, 2, 4, the a's at 1, 5 and the g's at 3, 6. The valid picks are b0 a1 g3, b0 a1 g6, b0 a5 g6, b2 a5 g6 and b4 a5 g6: 5.",
        ],
        edge=[
            "If t is longer than s, the answer is 0.",
            "An empty t can be formed in exactly one way (pick nothing), so it gives 1.",
        ],
    ),
    "ipo": dict(
        examples=[
            "With 0 capital only project 0 is possible: capital becomes 1. Now projects 1 and 2 are both affordable, so take the more profitable one (3): 1 + 3 = 4.",
            "Do them in order: project 0 gives capital 1, which unlocks project 1 (now 3), which unlocks project 2 (now 6).",
        ],
        edge=[
            "If no project is affordable, stop early: you keep the capital you started with.",
            "Each round, take the most profitable project you can afford right now.",
        ],
    ),
    "subarray-sum-k": dict(
        examples=[
            "[1, 1] appears twice (positions 0-1 and 1-2), and each sums to 2: 2.",
            "[1, 2] and [3] both sum to 3: 2.",
        ],
        edge=[
            "Numbers can be negative or zero, so a sliding window doesn't work; [1, -1, 0] with k = 0 has 3 such subarrays.",
            "Count earlier prefix sums in a map: every earlier prefix equal to (current prefix - k) starts one valid subarray.",
        ],
    ),
    "smaller-than-current": dict(
        examples=[
            "8 is bigger than 1, 2, 2 and 3 (4 numbers). 1 has none below it. Each 2 has only the 1 (1). 3 has 1, 2 and 2 (3). So [4, 0, 1, 1, 3].",
            "6 is bigger than 5 and 4 (2), 5 than 4 (1), 4 than nothing (0), 8 than all three (3).",
        ],
        edge=[
            "Equal values don't count, only strictly smaller ones: in [2, 2] both answers are 0.",
        ],
    ),
    "max-depth-tree": dict(
        examples=[
            "The longest path is 3 -> 20 -> 15 (or 3 -> 20 -> 7), which has 3 nodes.",
            "1 -> 2 is the only path, with 2 nodes.",
        ],
        edge=[
            "An empty tree has depth 0.",
            "Depth here counts nodes, not edges, so a single node has depth 1.",
        ],
    ),
    "min-size-subarray": dict(
        examples=[
            "No single number reaches 7, but [4, 3] sums to exactly 7, so the shortest length is 2.",
            "The 4 on its own already reaches 4, so the answer is 1.",
        ],
        edge=[
            "If even the whole array doesn't reach target, return 0.",
            "All numbers are positive, so shrinking the window from the left always lowers the sum; that's why the sliding window works.",
        ],
    ),
    "eventual-safe-states": dict(
        examples=[
            "5 and 6 have no outgoing edges, so they are safe. 2 and 4 only lead to 5, so they are safe too. But 0 -> 1 -> 3 -> 0 is a loop, so 0, 1 and 3 can walk forever: [2, 4, 5, 6].",
            "Only 4 has no outgoing edges. 1 points to itself (a loop), and 0, 2 and 3 can all reach that loop or the loop 0 -> 3 -> 0, so only 4 is safe.",
        ],
        edge=[
            "A node with no outgoing edges is always safe.",
            "A node that can reach a cycle, even through one choice among several, is not safe.",
        ],
    ),
    "connected-components": dict(
        examples=[
            "0, 1 and 2 are linked together, and 3 and 4 are linked together, so there are 2 groups.",
            "The edges form one chain 0-1-2-3-4, so everything is one group: 1.",
        ],
        edge=[
            "A vertex with no edges is a component on its own: 3 vertices and no edges give 3.",
        ],
    ),
    "binary-tree-paths": dict(
        examples=[
            "Node 2 has a right child 5, so one path is 1->2->5. Node 3 is a leaf, so the other path is 1->3.",
            "A single node is both the root and a leaf: \"1\".",
        ],
        edge=[
            "A node with only one child is not a leaf, so a path never stops there.",
        ],
    ),
    "group-anagrams-count": dict(
        examples=[
            "\"eat\", \"tea\" and \"ate\" use the same letters, as do \"tan\" and \"nat\", while \"bat\" is on its own: 3 groups.",
            "There is one word (the empty string), and it forms a group on its own: 1.",
        ],
        edge=[
            "The same word repeated is still one group: [\"ab\", \"ba\", \"ab\"] gives 1.",
            "Sorting each word's letters gives a key that all its anagrams share.",
        ],
    ),
    "max-score-k-ops": dict(
        examples=[
            "Take each 10 once: 5 x 10 = 50. (A used 10 becomes ceil(10 / 3) = 4, which is never better than an unused 10.)",
            "Take 10 (it becomes 4), then that 4 (it becomes 2), then a 3: 10 + 4 + 3 = 17.",
        ],
        edge=[
            "The same index can be picked again, as the 4 in Example 2 shows.",
            "Always taking the current largest is optimal, so a max-heap does it.",
        ],
    ),
    "nice-subarrays": dict(
        examples=[
            "The subarrays with exactly three odd numbers are [1, 1, 2, 1] and [1, 2, 1, 1]: 2.",
            "There are no odd numbers at all, so no subarray has one: 0.",
        ],
        edge=[
            "Even numbers around the odd ones extend a nice subarray without changing its odd count.",
            "exactly(k) = atMost(k) - atMost(k - 1) turns this into two sliding windows.",
        ],
    ),
    "two-city-scheduling": dict(
        examples=[
            "Sort people by how much cheaper A is than B: person 1 saves 170 by going to A, person 0 saves 10, while persons 3 and 2 are cheaper in B. Send the first two to A (30 + 10) and the rest to B (20 + 50): 110.",
            "Sorted by cost A minus cost B, persons 0, 3 and 5 go to A (259 + 184 + 577 = 1020) and persons 2, 1 and 4 to B (667 + 54 + 118 = 839). Total 1859.",
        ],
        edge=[
            "Exactly half must go to each city, even when everyone would prefer the same one.",
        ],
    ),
    "hamming-distance": dict(
        examples=[
            "1 is 001 and 4 is 100. They differ in the first and last positions: 2.",
            "3 is 11 and 1 is 01. Only the left bit differs: 1.",
        ],
        edge=[
            "Equal numbers have distance 0.",
            "x ^ y has a 1 exactly where they differ, so count its 1 bits.",
        ],
    ),
    "remove-stones-min-total": dict(
        examples=[
            "Halve the biggest pile each time: 9 loses 4 (now 5), then a 5 loses 2 (now 3). The piles are 5, 4, 3 = 12.",
            "7 loses 3 (now 4), 6 loses 3 (now 3), then a 4 loses 2 (now 2). The piles are 2, 3, 3, 4 = 12.",
        ],
        edge=[
            "The same pile can be chosen again if it is still the largest.",
            "floor(pile / 2) stones are removed, so a pile of 1 can't shrink.",
        ],
    ),
    "subarray-sums-divisible-by-k": dict(
        examples=[
            "Running sums are 4, 9, 9, 7, 4, 5, with remainders 4, 4, 4, 2, 4, 0 (plus 0 before the start). Two running sums with the same remainder bound a subarray divisible by 5: the four 4s make 6 pairs and the two 0s make 1. Total 7.",
            "The only subarray is [5], and 5 isn't divisible by 9: 0.",
        ],
        edge=[
            "Negative sums give negative remainders in Java and C++; add k to fix them. [-1, 1] with k = 5 has 1 subarray ([-1, 1] sums to 0).",
            "Start the count with remainder 0 seen once, for subarrays that begin at index 0.",
        ],
    ),
    "asteroid-collision": dict(
        examples=[
            "-5 moves left into 10, which is bigger, so -5 explodes. 5 and 10 move the same way and never meet: [5, 10].",
            "8 and -8 meet and are the same size, so both explode: [].",
        ],
        edge=[
            "Asteroids moving apart never collide: [-1, 1] stays as it is.",
            "One asteroid can destroy several: in [10, 2, -5], -5 destroys 2 and is then destroyed by 10, leaving [10].",
        ],
    ),
    "is-bipartite": dict(
        examples=[
            "0, 1 and 2 are all connected to each other (a triangle). With only two groups, two of them would have to share a group: false.",
            "The edges form a square 0-1-2-3-0. Put 0 and 2 in one group and 1 and 3 in the other; every edge crosses: true.",
        ],
        edge=[
            "A cycle of odd length can never be split into two groups.",
            "The graph can have several separate parts; colour each one.",
        ],
    ),
    "min-deletions-unique-freq": dict(
        examples=[
            "a appears twice and b once; the counts are already different: 0.",
            "a and b both appear 3 times and c twice. Delete one b (counts 3, 2, 2), then one c (counts 3, 2, 1): 2 deletions.",
        ],
        edge=[
            "A character can be deleted completely (count 0). \"abc\" needs 2 deletions, leaving one letter.",
        ],
    ),
    "frequency-most-frequent": dict(
        examples=[
            "Raise 1 and 2 to 4: that costs 3 + 2 = 5 operations, exactly k. Now all three are 4: frequency 3.",
            "Raising 4 to 8 costs 4, and raising 8 to 13 costs 5; either gives two equal values. Making three equal would cost at least 14, so the answer is 2.",
        ],
        edge=[
            "You can only increase values, so the target is always the largest value in the chosen group.",
            "Sort first: the best group is always a run of neighbouring values in sorted order.",
        ],
    ),
    "substrings-with-all-three": dict(
        examples=[
            "Count by where each substring ends. Ending at index 2 there is 1 (\"abc\"), at index 3 there are 2, at 4 there are 3, at 5 there are 4: 1 + 2 + 3 + 4 = 10.",
            "Only substrings that end at the final b contain a c, a b and an a; they can start at index 0, 1 or 2: 3.",
        ],
        edge=[
            "For each end, the number of valid starts is 1 + the smallest of the last positions of a, b and c.",
        ],
    ),
    "two-sum-count": dict(
        examples=[
            "1 + 5 = 6 and 7 + (-1) = 6: 2 pairs.",
            "Any two of the four 1s make 2, and there are 4 x 3 / 2 = 6 ways to pick two: 6.",
        ],
        edge=[
            "Pairs are counted by index, so equal values give several pairs.",
        ],
    ),
    "smallest-divisor": dict(
        examples=[
            "With divisor 5 the rounded-up results are 1, 1, 1, 2, which sum to 5, within 6. With divisor 4 they would be 1, 1, 2, 3 = 7, too much. So 5.",
            "There are 5 numbers, so the sum is at least 5, and it reaches 5 only when every result is 1. That needs a divisor of at least the biggest number: 44.",
        ],
        edge=[
            "A bigger divisor never makes the sum bigger, which is why you can binary search it.",
            "Divide rounding up: (x + d - 1) / d.",
        ],
    ),
    # ---- batch 5: daily questions for 6 Apr - 5 May 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "minimum-window-substring": dict(
        examples=[
            "\"ADOBEC\" at the start contains A, B and C, but it is 6 letters long. \"BANC\" at the end also has all three in only 4 letters, and nothing shorter does: \"BANC\".",
            "s itself is \"a\", which is exactly t: \"a\".",
        ],
        edge=[
            "If s can't cover t, return \"\": t = \"aa\" needs two a's, so s = \"a\" gives \"\".",
            "Count letters with multiplicity: a t with two A's needs a window with two A's.",
        ],
    ),
    "maximal-square": dict(
        examples=[
            "Rows 1 and 2, columns 2 and 3 (counting from 0) are all 1s, which is a 2 x 2 square. No 3 x 3 block is all 1s, so the area is 2 x 2 = 4.",
            "The 1s only touch diagonally, so the biggest square is a single cell: area 1.",
        ],
        edge=[
            "A matrix with no 1s gives 0.",
            "Return the area (side x side), not the side length.",
        ],
    ),
    "lemonade-change": dict(
        examples=[
            "The first three customers pay $5 each. The $10 gets one $5 back. The $20 gets $10 + $5 back. Everyone got change: true.",
            "After 5, 5, 10, 10 you hold two $10s and no $5. The $20 needs $15 back, which you can't make from $10s: false.",
        ],
        edge=[
            "If the very first customer pays $10, you have no change: false.",
            "For a $20, give $10 + $5 rather than three $5s when you can; $5s are more useful later.",
        ],
    ),
    "string-to-integer-atoi": dict(
        examples=[
            "\"42\" is just digits: 42.",
            "Skip the spaces, read the minus sign, then read 042, which is 42. With the sign: -42.",
        ],
        edge=[
            "Reading stops at the first non-digit: \"4193 with words\" gives 4193, and \"words 42\" gives 0.",
            "Clamp to the int range: \"91283472332\" gives 2147483647. Check for overflow before multiplying by 10.",
        ],
    ),
    "interval-list-intersections": dict(
        examples=[
            "Overlap each pair that meets: [0,2] and [1,5] give [1,2]; [5,10] and [1,5] touch at [5,5]; [5,10] and [8,12] give [8,10]; [13,23] and [15,24] give [15,23]; [24,25] meets [15,24] at [24,24] and [25,26] at [25,25].",
            "The second list is empty, so nothing overlaps: [].",
        ],
        edge=[
            "Intervals are closed, so touching endpoints count: [5,10] and [1,5] share [5,5].",
            "After comparing two intervals, move past whichever ends first.",
        ],
    ),
    "climbing-stairs": dict(
        examples=[
            "There are 2 ways: 1 + 1, or a single 2-step.",
            "There are 3 ways: 1 + 1 + 1, 1 + 2 and 2 + 1.",
        ],
        edge=[
            "n = 1 has one way.",
            "The last move is a 1-step or a 2-step, so ways(n) = ways(n - 1) + ways(n - 2): 1, 2, 3, 5, 8, ... (n = 5 gives 8).",
        ],
    ),
    "island-perimeter": dict(
        examples=[
            "There are 7 land cells, each with 4 sides: 28. Wherever two land cells touch, that side is inside the island and is counted by both, so subtract 2 for each of the 6 shared sides: 28 - 12 = 16.",
            "One land cell on its own has 4 sides: 4.",
        ],
        edge=[
            "Only sides that touch water or the edge of the grid count.",
        ],
    ),
    "house-robber": dict(
        examples=[
            "Rob houses 0 and 2: 1 + 3 = 4. They aren't neighbours.",
            "Rob houses 0, 2 and 4: 2 + 9 + 1 = 12.",
        ],
        edge=[
            "With one house, take it.",
            "It isn't always every other house: in [2, 1, 1, 2] the best is houses 0 and 3, for 4.",
        ],
    ),
    "redundant-connection": dict(
        examples=[
            "The three edges form a triangle, so one must go. Removing the last of them, [2, 3], leaves a tree.",
            "1-2, 2-3 and 3-4 make a path, and 1-4 closes the loop 1-2-3-4-1. 1-5 just adds a leaf. So remove [1, 4].",
        ],
        edge=[
            "Add edges one by one with union-find; the first edge whose two ends are already connected is the extra one.",
        ],
    ),
    "merge-nodes-between-zeros": dict(
        examples=[
            "Between the first two 0s are 3 and 1 (sum 4), and between the next two are 4, 5 and 2 (sum 11): [4, 11].",
            "The groups are [1], [3] and [2, 2], with sums 1, 3 and 4.",
        ],
        edge=[
            "Each 0 ends a group; the final 0 ends the last one.",
        ],
    ),
    "longest-ones-after-deleting": dict(
        examples=[
            "Delete the 0 and the three 1s join up: 3.",
            "Delete the 0 at index 4: the 1s at indices 1-3 and 5-6 join into a run of 5.",
        ],
        edge=[
            "You must delete exactly one element, even when every element is 1: [1, 1, 1] gives 2.",
            "If there are no 1s, the answer is 0.",
        ],
    ),
    "intersection-sorted": dict(
        examples=[
            "2 and 4 appear in both arrays; the repeated 2s still count once: [2, 4].",
            "No value appears in both: [].",
        ],
        edge=[
            "Each common value is listed once, even if it repeats in both arrays.",
        ],
    ),
    "gray-code": dict(
        examples=[
            "With one bit the sequence is 0, 1.",
            "Take [0, 1], then the same list reversed with the top bit set: 1 + 2 = 3, 0 + 2 = 2. In binary 00, 01, 11, 10, each step changes one bit: [0, 1, 3, 2].",
        ],
        edge=[
            "Each step doubles the list: n = 3 gives [0, 1, 3, 2, 6, 7, 5, 4].",
        ],
    ),
    "contains-duplicate": dict(
        examples=[
            "1 appears twice: true.",
            "All four values are different: false.",
        ],
        edge=[
            "An array with one element has no duplicate: false.",
        ],
    ),
    "jump-game": dict(
        examples=[
            "Jump 1 step to index 1 (value 3), then 3 steps to the last index: true.",
            "Every route lands on index 3, whose value is 0, so you can never get past it: false.",
        ],
        edge=[
            "An array of one element: you are already at the end, true.",
            "A 0 at the start of a longer array means you can't move: false.",
        ],
    ),
    "sudoku-solver": dict(
        examples=[
            "Fill each empty cell with a digit that doesn't already appear in its row, column or 3 x 3 box, and undo a choice when it leads to a dead end. The finished grid has every digit 1 to 9 exactly once in each row, column and box, starting \"534678912\".",
        ],
        edge=[
            "The given digits never change.",
            "When a cell has no valid digit left, go back and change an earlier choice (backtracking).",
        ],
    ),
    "insert-interval": dict(
        examples=[
            "[2,5] overlaps [1,3], so they merge into [1,5]. [6,9] is untouched: [[1, 5], [6, 9]].",
            "[4,8] overlaps [3,5], [6,7] and [8,10], so all four merge into [3,10]: [[1, 2], [3, 10], [12, 16]].",
        ],
        edge=[
            "With no intervals, the answer is just the new one: [[5, 7]].",
            "Intervals that only touch also merge: [1,2] and [2,3] become [1,3].",
        ],
    ),
    "132-pattern": dict(
        examples=[
            "The numbers only go up, so there's never a later number between an earlier small one and a bigger middle one: false.",
            "1, then 4, then 2: 1 < 2 < 4, which is the 1-3-2 shape: true.",
        ],
        edge=[
            "The comparisons are strict: [1, 1, 1] is false.",
            "The order matters: the smallest comes first, the largest in the middle, the middle value last.",
        ],
    ),
    "assign-cookies": dict(
        examples=[
            "Both cookies have size 1, which only satisfies the child who needs 1: 1.",
            "Give size 1 to the child who needs 1 and size 2 to the child who needs 2: 2.",
        ],
        edge=[
            "With no cookies, no child is content: 0.",
            "Sort both lists and give each child the smallest cookie that is big enough.",
        ],
    ),
    "reorder-list": dict(
        examples=[
            "Alternate between the front and the back: 1, 4, then 2, 3: [1, 4, 2, 3].",
            "1, 5, 2, 4, and the middle 3 ends up last: [1, 5, 2, 4, 3].",
        ],
        edge=[
            "Lists of one or two nodes don't change.",
            "Find the middle, reverse the second half, then weave the two halves together.",
        ],
    ),
    "minimum-spanning-tree": dict(
        examples=[
            "Take the cheapest edges that don't make a loop: 0-2 (1), then 1-2 (3). All three vertices are now joined, so 0-1 (5) isn't needed: 1 + 3 = 4.",
            "The only edge must be used: 5.",
        ],
        edge=[
            "A spanning tree of n vertices always has n - 1 edges.",
            "Skip any edge whose ends are already connected; it would make a loop.",
        ],
    ),
    "remove-all-occurrences": dict(
        examples=[
            "Remove the first \"abc\": \"dabaabcbc\". Removing again gives \"dababc\", and once more gives \"dab\", which has no \"abc\" left.",
            "Removing the middle \"xy\" brings a new x and y together each time: axxxxyyyyb -> axxxyyyb -> axxyyb -> axyb -> ab.",
        ],
        edge=[
            "A removal can create a new match, so keep going until none is left.",
            "A stack makes this one pass: push characters and pop part whenever the top spells it.",
        ],
    ),
    "maximum-69-number": dict(
        examples=[
            "Changing the first 6 makes the biggest difference: 9669 becomes 9969.",
            "The only 6 is the last digit: 9996 becomes 9999.",
        ],
        edge=[
            "If there is no 6, leave the number as it is: 999 stays 999.",
        ],
    ),
    "recursive-digit-sum": dict(
        examples=[
            "The digits of 148 add up to 13, and 3 copies make 39. Then 3 + 9 = 12, and 1 + 2 = 3.",
            "The digits of 9875 add up to 29, and 4 copies make 116. Then 1 + 1 + 6 = 8.",
        ],
        edge=[
            "Don't build the repeated string; sum n's digits once and multiply by k.",
        ],
    ),
    "remove-element": dict(
        examples=[
            "Drop both 3s and keep the rest in order: [2, 2].",
            "Drop every 2: [0, 1, 3, 0, 4].",
        ],
        edge=[
            "If val doesn't appear, the array doesn't change.",
            "If every element is val, the result is empty.",
        ],
    ),
    "meeting-rooms-ii": dict(
        examples=[
            "[0,30] overlaps both other meetings, but [5,10] and [15,20] don't overlap each other, so they can share a room: 2.",
            "The meetings don't overlap, so one room is enough: 1.",
        ],
        edge=[
            "A meeting that ends exactly when another starts can use the same room: [1,5] and [5,8] need 1.",
        ],
    ),
    "course-schedule": dict(
        examples=[
            "Take course 0, then course 1: true.",
            "Each course needs the other first, which is a loop: false.",
        ],
        edge=[
            "With no prerequisites, every course can be taken: true.",
            "A course that requires itself is a loop: false.",
        ],
    ),
    # ---- batch 6: daily questions for 6 May - 4 Jun 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "count-inversions": dict(
        examples=[
            "5 is bigger than the 4 numbers after it, 3 is bigger than 2 and 1 (2), 2 is bigger than 1 (1), and 4 is bigger than 1 (1). That is 4 + 2 + 1 + 1 = 8.",
            "The array is already in order, so no pair is out of place: 0.",
        ],
        edge=[
            "Equal values are not an inversion: [2, 2] gives 0.",
            "A reversed array has the most: [3, 2, 1] gives 3.",
        ],
    ),
    "subset-sum": dict(
        examples=[
            "4 + 5 = 9, so the answer is true.",
            "Without 34 (too big on its own), the other numbers add up to only 3 + 4 + 12 + 5 + 2 = 26, so 30 can't be reached: false.",
        ],
        edge=[
            "Loop the sums from high to low for each number, so the same number isn't used twice.",
        ],
    ),
    "remove-duplicates-ii": dict(
        examples=[
            "1 appears three times, so one copy goes; 2 appears twice and stays: [1, 1, 2, 2, 3].",
            "1 appears four times, so two copies go: [0, 0, 1, 1, 2, 3, 3].",
        ],
        edge=[
            "If no value appears more than twice, nothing changes.",
            "Keep a value when it differs from the one two places back in what you've kept.",
        ],
    ),
    "array-sign": dict(
        examples=[
            "There are 4 negative numbers and no zero. An even number of negatives gives a positive product: 1.",
            "There is a 0, so the product is 0.",
        ],
        edge=[
            "One negative number makes the product negative: [-5] gives -1.",
            "Don't multiply the numbers; the product can overflow. Just count negatives and look for a zero.",
        ],
    ),
    "min-days-bouquets": dict(
        examples=[
            "By day 3, the flowers at positions 0, 2 and 4 have bloomed. Each bouquet needs one flower, so that makes 3 bouquets: day 3.",
            "3 bouquets of 2 flowers need 6 flowers, but there are only 5: -1.",
        ],
        edge=[
            "If m x k is more than the number of flowers, it's impossible.",
            "The flowers in a bouquet must be next to each other.",
        ],
    ),
    "max-area-island": dict(
        examples=[
            "There are two islands of 4 cells each (one around the top middle, one on the right). The largest has area 4.",
            "There is no land, so the answer is 0.",
        ],
        edge=[
            "Cells that only touch diagonally are not connected.",
        ],
    ),
    "pivot-index": dict(
        examples=[
            "At index 3, the left side is 1 + 7 + 3 = 11 and the right side is 5 + 6 = 11. They match: 3.",
            "The left and right sums are 0 vs 5, then 1 vs 3, then 3 vs 0. They never match: -1.",
        ],
        edge=[
            "The left sum at index 0 is 0: in [2, 1, -1] the right side is 1 + (-1) = 0, so the answer is 0.",
            "Return the leftmost pivot if there are several.",
        ],
    ),
    "rotation-count": dict(
        examples=[
            "The smallest value, 0, is at index 4, so the array was rotated 4 times.",
            "The smallest value, 1, is at index 3: 3 rotations.",
        ],
        edge=[
            "An array that wasn't rotated has its minimum at index 0: 0.",
        ],
    ),
    "remove-duplicates-ii-list": dict(
        examples=[
            "3 and 4 each appear twice, so every copy of them goes: [1, 2, 5].",
            "1 appears three times, so all three go: [2, 3].",
        ],
        edge=[
            "If every value is repeated, the list becomes empty: [1, 1] gives [].",
            "A dummy node before the head handles removing the first nodes.",
        ],
    ),
    "basic-calculator-ii": dict(
        examples=[
            "Multiplication goes before addition: 2 * 2 = 4, then 3 + 4 = 7.",
            "Ignore the spaces. 3 / 2 = 1.5, and division drops the fraction: 1.",
        ],
        edge=[
            "Division truncates: \"14-3/2\" is 14 - 1 = 13.",
            "Apply * and / straight away, and leave + and - for the end by pushing signed numbers on a stack.",
        ],
    ),
    "min-insertions-palindrome": dict(
        examples=[
            "\"zzazz\" already reads the same backwards: 0.",
            "The longest part that is already a palindrome (keeping order) is \"mam\", 3 letters. The other 2 letters each need a partner inserted: for example \"mbdadbm\". 5 - 3 = 2.",
        ],
        edge=[
            "A single character is already a palindrome: 0.",
            "\"ab\" needs 1 insertion (\"aba\").",
        ],
    ),
    "cycle-directed": dict(
        examples=[
            "1 -> 2 -> 3 -> 1 follows the arrows back to the start: true.",
            "Both 0 -> 1 -> 3 and 0 -> 2 -> 3 reach 3, but no arrow leads back up, so there is no cycle: false.",
        ],
        edge=[
            "An edge from a vertex to itself is a cycle: [0, 0] gives true.",
            "Two paths to the same vertex (a diamond) is not a cycle; that is why a plain visited set isn't enough, you need the \"on the current path\" flag.",
        ],
    ),
    "image-smoother": dict(
        examples=[
            "Every cell averages to less than 1. The centre is 8 / 9, an edge cell 5 / 6 and a corner 3 / 4, and rounding down gives 0 everywhere.",
            "A corner averages 4 cells: (100 + 200 + 200 + 50) / 4 = 137.5, so 137. An edge cell averages 6: 850 / 6 = 141.67, so 141. The centre averages all 9: 1250 / 9 = 138.9, so 138.",
        ],
        edge=[
            "Corner cells have 4 cells to average and edge cells have 6, not 9.",
            "Read from the original image, not the one you are writing.",
        ],
    ),
    "factorial-trailing-zeroes": dict(
        examples=[
            "3! = 6, which ends in no zeros: 0.",
            "5! = 120, which ends in one zero: 1.",
        ],
        edge=[
            "25 contributes two 5s: 25! has 25 / 5 + 25 / 25 = 6 trailing zeros.",
            "Count factors of 5 only; there are always more 2s than 5s.",
        ],
    ),
    "combination-sum-count": dict(
        examples=[
            "2 + 2 + 3 and 7 are the only combinations: 2.",
            "2 + 2 + 2 + 2, 2 + 3 + 3 and 3 + 5: 3.",
        ],
        edge=[
            "If no combination works, the answer is 0: candidates [2] can't make 3.",
        ],
    ),
    "ways-to-split-array": dict(
        examples=[
            "The total is 13. Splitting after index 0 gives 10 vs 3 (valid), after index 1 gives 14 vs -1 (valid), after index 2 gives 6 vs 7 (not valid): 2.",
            "The total is 6. Splitting after index 0 gives 2 vs 4 (no), after index 1 gives 5 vs 1 (yes), after index 2 gives 6 vs 0 (yes): 2.",
        ],
        edge=[
            "\"At least\" includes equal: [1, 1] has 1 valid split.",
            "The right part can't be empty, so the last index is never a split point.",
        ],
    ),
    "lcm": dict(
        examples=[
            "Multiples of 4 are 4, 8, 12 and multiples of 6 are 6, 12. The first one in common is 12 (or 4 / gcd 2 x 6 = 12).",
            "5 and 7 share no factor, so the LCM is 5 x 7 = 35.",
        ],
        edge=[
            "If one number divides the other, the LCM is the bigger one: lcm(3, 6) = 6.",
            "Divide by the gcd before multiplying to avoid overflow.",
        ],
    ),
    "minimum-path-sum": dict(
        examples=[
            "Go right, right, down, down along 1 -> 3 -> 1 -> 1 -> 1, which sums to 7. Every other route is more expensive.",
            "Along the top row and down: 1 + 2 + 3 + 6 = 12.",
        ],
        edge=[
            "A single row has only one path: [[1, 2, 3]] gives 6.",
        ],
    ),
    "score-after-flipping": dict(
        examples=[
            "Flip row 0 so every row starts with 1. Then flip column 2 (only one 1) and column 3 (no 1s). The rows become 1111, 1001 and 1111, which are 15 + 9 + 15 = 39.",
            "Flip the only cell: 1.",
        ],
        edge=[
            "The first column is worth the most, so make every row start with 1 first.",
            "After that, flip a column only if it has more 0s than 1s.",
        ],
    ),
    "min-cost-move-chips": dict(
        examples=[
            "Chips at 1 and 3 are odd and the chip at 2 is even. Moving by 2 is free, so only switching between odd and even costs. Move the single even chip: 1.",
            "Three chips are even and two are odd; move the two odd ones: 2.",
        ],
        edge=[
            "If every chip has the same parity, the cost is 0.",
        ],
    ),
    "integer-replacement": dict(
        examples=[
            "8 -> 4 -> 2 -> 1: 3 steps.",
            "7 -> 8 -> 4 -> 2 -> 1 (or 7 -> 6 -> 3 -> 2 -> 1): 4 steps either way.",
        ],
        edge=[
            "n = 1 needs no steps.",
            "Going up isn't always better: 3 -> 2 -> 1 takes 2 steps, but 3 -> 4 -> 2 -> 1 takes 3.",
            "Use a long for n + 1, so the largest int doesn't overflow.",
        ],
    ),
    "predict-the-winner": dict(
        examples=[
            "Whichever end player 1 takes (1 or 2), player 2 takes the 5. Player 1 ends with 3 and player 2 with 5: false.",
            "Player 1 takes 1. Whatever player 2 takes (5 or 7), the 233 becomes available and player 1 takes it, for 234 against at most 12: true.",
        ],
        edge=[
            "A tie counts as a win for player 1: [1, 1] gives true.",
            "Think in terms of your lead over the other player, not your own total.",
        ],
    ),
    "surrounded-regions": dict(
        examples=[
            "The three O's in the middle can't reach the border, so they flip to X. The O in the bottom row is on the border and stays: XXXX, XXXX, XXXX, XOXX.",
            "There are no O's, so the board stays [\"X\"].",
        ],
        edge=[
            "An O connected to a border O (through other O's) is safe, even deep inside the board.",
            "Start from the border O's and mark everything they reach; flip the rest.",
        ],
    ),
    "distribute-candies": dict(
        examples=[
            "She can eat 3 candies and there are 3 types, so one of each: 3.",
            "She can eat only 2, so at most 2 types, even though there are 3: 2.",
        ],
        edge=[
            "If every candy is the same type, the answer is 1.",
            "The answer is the smaller of the number of types and n / 2.",
        ],
    ),
    "all-divisors": dict(
        examples=[
            "Divisors come in pairs: 1 and 36, 2 and 18, 3 and 12, 4 and 9, and 6 with itself. In order: 1, 2, 3, 4, 6, 9, 12, 18, 36.",
            "1 has only itself as a divisor: [1].",
        ],
        edge=[
            "For a perfect square, list the square root once (6 for 36).",
            "A prime has exactly two divisors: 13 gives [1, 13].",
        ],
    ),
    "minimize-max-pair-sum": dict(
        examples=[
            "Sorted: 2, 3, 3, 5. Pair smallest with largest: (2, 5) = 7 and (3, 3) = 6. The largest pair sum is 7.",
            "Sorted: 2, 3, 4, 4, 5, 6. The pairs (2, 6), (3, 5) and (4, 4) all sum to 8.",
        ],
        edge=[
            "Pairing the smallest with the largest keeps every pair close to the average, which is why it is optimal.",
        ],
    ),
    "top-k-frequent-words": dict(
        examples=[
            "\"i\" and \"love\" both appear twice, more than any other word. They tie, so they go in alphabetical order: [\"i\", \"love\"].",
            "\"the\" appears 4 times, \"is\" 3, \"sunny\" 2 and \"day\" 1, so that is the order.",
        ],
        edge=[
            "Words with equal counts go in alphabetical order: [\"b\", \"a\"] with k = 2 gives [\"a\", \"b\"].",
        ],
    ),
    "cheapest-flights-k-stops": dict(
        examples=[
            "0 -> 1 -> 2 -> 3 costs only 400, but that is 2 stops and k = 1. With at most one stop, 0 -> 1 -> 3 for 100 + 600 = 700 is the cheapest.",
            "0 -> 1 -> 2 costs 200 with one stop, cheaper than the direct 500.",
        ],
        edge=[
            "k = 0 allows only direct flights: the same flights with k = 0 give 500.",
            "If dst can't be reached within k stops, return -1.",
        ],
    ),
    # ---- batch 7: daily questions for 5 Jun - 3 Aug 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "matchsticks-square": dict(
        examples=[
            "The sticks total 8, so each side must be 2. Three 2-sticks make three sides and 1 + 1 makes the fourth: true.",
            "The sticks total 16, so each side must be 4. The 4 makes one side, but no combination of the 3s adds up to 4: false.",
        ],
        edge=[
            "If the total isn't divisible by 4, the answer is false: [1, 1, 1] can't work.",
            "A stick longer than a side makes it impossible. Trying the longest sticks first finds dead ends sooner.",
        ],
    ),
    "reverse-list-ii": dict(
        examples=[
            "Positions 2 to 4 hold 2, 3, 4. Reversed they are 4, 3, 2, and the ends stay put: [1, 4, 3, 2, 5].",
            "Reversing a single node changes nothing: [5].",
        ],
        edge=[
            "left = 1 reverses from the head: [1, 2, 3] with left 1, right 2 gives [2, 1, 3]. A dummy node before the head makes this easy.",
        ],
    ),
    "upper-bound": dict(
        examples=[
            "The first value bigger than 2 is the 3 at index 3: 3.",
            "The first value bigger than 9 is 15, at index 4: 4.",
        ],
        edge=[
            "If no value is bigger than x, the answer is the length: [1, 2] with x = 5 gives 2.",
            "If every value is bigger, the answer is 0.",
        ],
    ),
    "largest-perimeter-triangle": dict(
        examples=[
            "2, 1, 2 make a triangle, because 1 + 2 is more than 2. Perimeter 2 + 1 + 2 = 5.",
            "10 is longer than any two others put together, and 1 + 1 isn't more than 2, so no triangle works: 0.",
        ],
        edge=[
            "Equal isn't enough: 1, 1, 2 would be flat (zero area), so [1, 1, 2] gives 0.",
            "Sort from largest and check each group of three neighbours; the first one that works is the answer.",
        ],
    ),
    "reverse-words-iii": dict(
        examples=[
            "Each word is reversed in place and the spaces stay: \"Let's\" becomes \"s'teL\", \"take\" becomes \"ekat\", and so on: \"s'teL ekat edoCteeL tsetnoc\".",
            "\"Mr\" becomes \"rM\" and \"Ding\" becomes \"gniD\": \"rM gniD\".",
        ],
        edge=[
            "A single word is simply reversed: \"abc\" becomes \"cba\".",
        ],
    ),
    "valid-triangle-number": dict(
        examples=[
            "(2, 2, 3) works, and so does (2, 3, 4) with either 2, which makes 3. (2, 2, 4) doesn't, because 2 + 2 isn't more than 4.",
            "Sorted: 2, 3, 4, 4. (2, 3, 4) works with either 4, plus (2, 4, 4) and (3, 4, 4): 4.",
        ],
        edge=[
            "Count by position, so equal lengths at different indices give different triangles.",
            "Sort, fix the longest side, and count pairs on its left whose sum is bigger.",
        ],
    ),
    "restore-ip-addresses": dict(
        examples=[
            "The digits split two ways into four parts from 0 to 255: 255.255.11.135 and 255.255.111.35.",
            "Each part must be a single 0 (\"00\" isn't allowed), so the only address is 0.0.0.0.",
        ],
        edge=[
            "No part may have a leading zero: \"010010\" gives only 0.10.0.10 and 0.100.1.0.",
            "A string longer than 12 digits can't be an address: the answer is empty.",
        ],
    ),
    "min-platforms": dict(
        examples=[
            "At 11:00 three trains are in the station: the 9:40 (leaves 12:00), the 9:50 (leaves 11:20) and the one arriving at 11:00. That is the busiest moment: 3.",
            "Every train leaves before the next one arrives, so one platform is enough: 1.",
        ],
        edge=[
            "A train arriving the same minute another departs needs its own platform: arrivals [900, 1000] and departures [1000, 1100] need 2.",
        ],
    ),
    "merge-triplets": dict(
        examples=[
            "[1, 8, 4] has an 8, more than the target's 7, so it can never be used. Merging [2, 5, 3] and [1, 7, 5] gives [2, 7, 5], the target: true.",
            "Both triplets have a middle value above 2, so neither can be used, and nothing is left: false.",
        ],
        edge=[
            "Skip any triplet that is bigger than the target anywhere; the rest can be merged freely.",
            "A single triplet equal to the target is enough.",
        ],
    ),
    "longest-substring-k-distinct": dict(
        examples=[
            "\"ece\" uses only e and c and is 3 long; adding b would make three letters: 3.",
            "\"aabbb\" uses only a and b and is 5 long: 5.",
        ],
        edge=[
            "If the whole string has at most two letters, the answer is its length: \"aaaa\" gives 4.",
        ],
    ),
    "left-rotate-one": dict(
        examples=[
            "Everything moves one place left and the 1 goes to the end: [2, 3, 4, 5, 1].",
            "One element rotates onto itself: [7].",
        ],
        edge=[
            "Save the first value before shifting, or it gets overwritten.",
        ],
    ),
    "search-2d-matrix": dict(
        examples=[
            "Read the matrix as one sorted list of 12 values; binary search finds 3 at position 1 (row 0, column 1): true.",
            "13 would sit between 11 and 16 in the middle row, but it isn't there: false.",
        ],
        edge=[
            "Position i of the flattened list is row i / columns, column i % columns.",
        ],
    ),
    "valid-perfect-square": dict(
        examples=[
            "4 x 4 = 16: true.",
            "3 x 3 = 9 and 4 x 4 = 16, and 14 is in between: false.",
        ],
        edge=[
            "1 = 1 x 1 is a perfect square.",
            "k x k can overflow an int for large num, so use a long.",
        ],
    ),
    "distinct-substrings-size-three": dict(
        examples=[
            "The windows are xyz, yzz, zza and zaz. Only xyz has three different letters: 1.",
            "The windows with three different letters are abc, bca, cab and abc again (each counts): 4.",
        ],
        edge=[
            "A string shorter than 3 has no windows: 0.",
        ],
    ),
    "dfs-traversal": dict(
        examples=[
            "From 0 go to its smallest neighbour 1, then 3, then 4. 4's only new neighbour is 2. Everything is visited: [0, 1, 3, 4, 2].",
            "0 is joined to 1, 2 and 3, none of which lead anywhere new, so they are visited in order: [0, 1, 2, 3].",
        ],
        edge=[
            "Vertices not reachable from 0 aren't listed: 3 vertices with only the edge 0-1 give [0, 1].",
            "Go deep before going wide: finish a neighbour's whole branch before the next neighbour.",
        ],
    ),
    "split-descending-consecutive": dict(
        examples=[
            "Any split of \"1234\" gives numbers that go up (like 1, 2, 3, 4 or 12, 34), never down by 1: false.",
            "Split as \"05\", \"004\", \"3\": the values are 5, 4, 3, each 1 less than the last: true.",
        ],
        edge=[
            "Leading zeros are fine: \"05\" is 5.",
            "You need at least two parts: \"1\" is false, while \"10\" (1 then 0) is true.",
        ],
    ),
    "insert-at-position": dict(
        examples=[
            "The new node goes between 1 and 2, so it ends up at index 1: [1, 9, 2, 3].",
            "Position 0 makes the new node the head: [9, 1, 2, 3].",
        ],
        edge=[
            "pos equal to the length appends at the end: [1, 2] with pos 2 gives [1, 2, 9].",
            "Inserting into an empty list at position 0 gives a one-node list.",
        ],
    ),
    "next-greatest-letter": dict(
        examples=[
            "Every letter is greater than \"a\", so the smallest one, \"c\", is the answer.",
            "\"c\" itself doesn't count (strictly greater), so the answer is \"f\".",
        ],
        edge=[
            "If no letter is greater, wrap around to the first: target \"j\" gives \"c\".",
        ],
    ),
    "rotate-array": dict(
        examples=[
            "The last 3 values (5, 6, 7) move to the front: [5, 6, 7, 1, 2, 3, 4].",
            "The last 2 values (3, 99) move to the front: [3, 99, -1, -100].",
        ],
        edge=[
            "k can be bigger than the length; use k % n. [1, 2, 3] rotated by 4 is the same as by 1: [3, 1, 2].",
            "Rotating by 0 (or by n) changes nothing.",
        ],
    ),
    "jewels-and-stones": dict(
        examples=[
            "a, A and A are jewels; the four b's aren't: 3.",
            "Letters are case-sensitive, so \"Z\" isn't the jewel \"z\": 0.",
        ],
        edge=[
            "Put the jewel letters in a set for quick lookups.",
        ],
    ),
    "container-most-water": dict(
        examples=[
            "Use the lines at index 1 (height 8) and index 8 (height 7). They are 7 apart and the water is as high as the shorter line: 7 x 7 = 49.",
            "Two lines of height 1 are 1 apart: 1 x 1 = 1.",
        ],
        edge=[
            "Always move the shorter line inward; moving the taller one can't make the container any taller.",
        ],
    ),
    "length-of-last-word": dict(
        examples=[
            "The last word is \"World\", 5 letters.",
            "Ignore the trailing spaces; the last word is \"moon\", 4 letters.",
        ],
        edge=[
            "Skip spaces at the end before counting: \"a \" gives 1.",
        ],
    ),
    "rotate-image": dict(
        examples=[
            "After a clockwise turn, the left column read from the bottom up (7, 4, 1) becomes the top row: [[7, 4, 1], [8, 5, 2], [9, 6, 3]].",
            "The same turn on a 4 x 4: the left column from the bottom up (15, 13, 2, 5) becomes the first row, and so on.",
        ],
        edge=[
            "In place: transpose (swap across the diagonal), then reverse each row.",
        ],
    ),
    "third-maximum": dict(
        examples=[
            "The three distinct values are 3, 2, 1; the third largest is 1.",
            "There are only two distinct values, so return the largest: 2.",
        ],
        edge=[
            "Duplicates count once: in [2, 2, 3, 1] the third largest distinct value is 1.",
        ],
    ),
    "contains-duplicate-ii": dict(
        examples=[
            "The two 1s are at indices 0 and 3, which are 3 apart, within k = 3: true.",
            "The 1s at indices 2 and 3 are 1 apart, within k = 1: true.",
        ],
        edge=[
            "Equal values that are too far apart don't count: [1, 2, 1] with k = 1 is false.",
            "Remember only each value's latest index; that is the closest one for anything after it.",
        ],
    ),
    "max-points-from-cards": dict(
        examples=[
            "Take the last three cards: 5 + 6 + 1 = 12. Put another way, the 4 cards left behind should have the smallest sum (1 + 2 + 3 + 4 = 10), and 22 - 10 = 12.",
            "Take any two of the 2s: 4.",
        ],
        edge=[
            "If k equals the number of cards, take them all: [1, 2] with k = 2 gives 3.",
        ],
    ),
    "remove-list-elements": dict(
        examples=[
            "Both 6s go: [1, 2, 3, 4, 5].",
            "An empty list stays empty: [].",
        ],
        edge=[
            "The head itself can be removed, even several times: [7, 7, 1] with val 7 gives [1]. A dummy node handles this.",
        ],
    ),
    "stock-cooldown": dict(
        examples=[
            "Buy at 1, sell at 2 (+1), rest for the cooldown day, buy at 0 and sell at 2 (+2). Total 3.",
            "With a single price there is nothing to sell: 0.",
        ],
        edge=[
            "If prices only fall, don't trade: 0.",
            "Track three states each day: holding a share, just sold (cooldown), or free to buy.",
        ],
    ),
    "three-sum-closest": dict(
        examples=[
            "-1 + 2 + 1 = 2 is 1 away from the target, and no other three numbers get closer: 2.",
            "The only three numbers sum to 0: 0.",
        ],
        edge=[
            "Sort, fix one number, and move two pointers inward: sum too small, move the left one; too big, move the right one.",
        ],
    ),
    "insert-gcd-nodes": dict(
        examples=[
            "gcd(18, 6) = 6, gcd(6, 10) = 2 and gcd(10, 3) = 1 go between the pairs: [18, 6, 6, 2, 10, 1, 3].",
            "A single node has no neighbour, so nothing is inserted: [7].",
        ],
        edge=[
            "After inserting, jump past the new node, or you'll insert between it and its neighbour too.",
        ],
    ),
    "range-covered": dict(
        examples=[
            "2 is in [1, 2], 3 and 4 are in [3, 4], and 5 is in [5, 6]. Every number from 2 to 5 is covered: true.",
            "The ranges stop at 20, so 21 isn't covered: false.",
        ],
        edge=[
            "Ranges can overlap; a number covered twice still counts once.",
        ],
    ),
    "subset-xor-sum": dict(
        examples=[
            "The subsets are {} = 0, {1} = 1, {3} = 3 and {1, 3} = 1 ^ 3 = 2. Their total is 6.",
            "The 8 subsets have XORs 0, 5, 1, 6, 4, 3, 7 and 2, which add up to 28.",
        ],
        edge=[
            "Shortcut: the answer is (OR of all numbers) x 2^(n - 1). For [5, 1, 6] that is 7 x 4 = 28.",
        ],
    ),
    "find-all-anagrams": dict(
        examples=[
            "\"cba\" at index 0 and \"bac\" at index 6 use exactly the letters a, b, c: [0, 6].",
            "\"ab\", \"ba\", \"ab\" start at 0, 1 and 2, and all are anagrams of \"ab\": [0, 1, 2].",
        ],
        edge=[
            "If p is longer than s, there are no matches.",
            "Slide a window the size of p and compare letter counts.",
        ],
    ),
    "bottom-view": dict(
        examples=[
            "Give the root position 0, left children one less and right children one more. Columns -2 to 2 end with 5, 10, 3, 14 and 25 (the lowest node in each column; 3 hides 20, 10 hides 8, 14 hides 22): [5, 10, 3, 14, 25].",
            "Each column has a single node, left to right: [3, 1, 2].",
        ],
        edge=[
            "When two nodes share a column and level, the later one in level order wins.",
        ],
    ),
    "sort-by-parity-ii": dict(
        examples=[
            "The evens 4, 2 go to indices 0 and 2, and the odds 5, 7 to indices 1 and 3: [4, 5, 2, 7].",
            "2 is already at an even index and 3 at an odd one: [2, 3].",
        ],
        edge=[
            "Keep each group's original order; use one write position for evens and one for odds.",
        ],
    ),
    "matrix-block-sum": dict(
        examples=[
            "Each cell sums the block within 1 step. The corner (0, 0) sees 1 + 2 + 4 + 5 = 12, the top middle sees the top two rows (21), and the centre sees everything (45).",
            "With k = 2 every block covers the whole 3 x 3 grid, so every cell is 45.",
        ],
        edge=[
            "Blocks are cut off at the grid's edges.",
            "2D prefix sums turn each block into four lookups instead of a loop.",
        ],
    ),
    "sort-list": dict(
        examples=[
            "Sorted: [1, 2, 3, 4].",
            "Sorted, negatives first: [-1, 0, 3, 4, 5].",
        ],
        edge=[
            "Merge sort suits a linked list: split at the middle with slow and fast pointers, sort each half, merge.",
        ],
    ),
    "word-ladder": dict(
        examples=[
            "hit -> hot -> dot -> dog -> cog changes one letter each step, and every word is in the list. That is 5 words.",
            "\"cog\" isn't in the list, so it can never be reached: 0.",
        ],
        edge=[
            "The answer counts words, including the first, not steps.",
            "Breadth-first search finds the shortest sequence first.",
        ],
    ),
    "count-distinct": dict(
        examples=[
            "The values are 1, 2 and 3: 3 distinct.",
            "Every value is 5: 1.",
        ],
        edge=[
            "A hash set keeps each value once; its size is the answer.",
        ],
    ),
    "shift-2d-grid": dict(
        examples=[
            "Shifting once moves the last value, 9, to the front, and everything else one step on: [[9, 1, 2], [3, 4, 5], [6, 7, 8]].",
            "The grid has 4 columns, so shifting 4 times moves each row down one, and the last row wraps to the top.",
        ],
        edge=[
            "Shifting by a multiple of rows x columns changes nothing; use k % (rows x columns).",
        ],
    ),
    "find-disappeared-numbers": dict(
        examples=[
            "With 8 numbers the range is 1 to 8. 1, 2, 3, 4, 7 and 8 appear, so 5 and 6 are missing: [5, 6].",
            "With 2 numbers the range is 1 to 2. Only 1 appears, so 2 is missing: [2].",
        ],
        edge=[
            "If every number appears, the answer is empty.",
        ],
    ),
    "ship-within-days": dict(
        examples=[
            "With capacity 15 the days are 1-5 (15), 6-7 (13), 8, 9 and 10: 5 days. With 14 it takes 6 days, so 15 is the least.",
            "With capacity 6: [3, 2], [2, 4], [1, 4], 3 days. With 5 it would take 4 days.",
        ],
        edge=[
            "The capacity is at least the heaviest package and at most the total weight.",
            "Packages can't be reordered, so count days greedily for each capacity you try.",
        ],
    ),
    "wiggle-subsequence": dict(
        examples=[
            "The differences go +6, -3, +5, -7, +3, alternating every time, so the whole array is a wiggle: 6.",
            "One longest wiggle is 1, 17, 10, 13, 10, 16, 8, going up and down in turn: 7.",
        ],
        edge=[
            "Equal neighbours aren't a wiggle; skip them.",
            "Just count how many times the direction changes.",
        ],
    ),
    "equal-row-column-pairs": dict(
        examples=[
            "Row 2 is [2, 7, 7] and column 1 reads 2, 7, 7 from top to bottom. They match: 1.",
            "Row 0 equals column 0, and rows 2 and 3 (both [2, 4, 2, 2]) each equal column 2: 3.",
        ],
        edge=[
            "Identical rows each count separately.",
        ],
    ),
    "median-row-sorted-matrix": dict(
        examples=[
            "All 9 values in order are 1, 2, 3, 3, 5, 6, 6, 9, 9. The middle (5th) one is 5.",
            "The values are 1, 2, 3, so the median is 2.",
        ],
        edge=[
            "Instead of sorting everything, binary search a value and count how many are at most it in each row.",
        ],
    ),
    "rotation-equal": dict(
        examples=[
            "Rotating [[0, 1], [1, 0]] by 90 degrees gives [[1, 0], [0, 1]], the target: true.",
            "mat has three 1s and target has two, and rotating never changes the count: false.",
        ],
        edge=[
            "Check all four rotations (0, 90, 180, 270 degrees).",
        ],
    ),
    "lca-bst": dict(
        examples=[
            "2 and 4 are both smaller than 5, so go left to 3. 2 is smaller than 3 and 4 bigger, so 3 is where they split: 3.",
            "2 is smaller than 5 and 7 bigger, so they split at the root: 5.",
        ],
        edge=[
            "A node counts as its own ancestor: for 3 and 4, the answer is 3.",
        ],
    ),
    "floyd-warshall": dict(
        examples=[
            "0 -> 2 directly costs 43, but 0 -> 1 -> 2 costs 1 + 6 = 7, so that entry becomes 7. Vertex 2 has no outgoing edges, so its row stays -1, -1, 0: [[0, 1, 7], [1, 0, 6], [-1, -1, 0]].",
            "0 reaches 1 for 25, but 1 can't get back to 0, so that stays -1: [[0, 25], [-1, 0]].",
        ],
        edge=[
            "Treat -1 as \"no path\"; never add it into a sum.",
            "Try every vertex k as a stop between every i and j.",
        ],
    ),
    "relative-ranks": dict(
        examples=[
            "The scores are already in order, so 5, 4 and 3 get \"Gold Medal\", \"Silver Medal\" and \"Bronze Medal\", and 2 and 1 get \"4\" and \"5\".",
            "In order the scores are 10, 9, 8, 4, 3. So 10 gets \"Gold Medal\", 9 \"Silver Medal\", 8 \"Bronze Medal\", 4 \"4\" and 3 \"5\", written back in input order.",
        ],
        edge=[
            "Return the ranks in the input order, not sorted order.",
        ],
    ),
    "path-max-gold": dict(
        examples=[
            "Walk 9 -> 8 -> 7: 24. Going from 8 to 6 or 5 instead collects less.",
            "Walk 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 down the left column, across and up the right: 28.",
        ],
        edge=[
            "You can start at any cell with gold.",
            "Empty (0) cells can't be entered, and no cell can be visited twice on a path.",
        ],
    ),
    "spiral-order": dict(
        examples=[
            "Top row 1, 2, 3; down the right 6, 9; back along the bottom 8, 7; up the left 4; then the centre 5.",
            "Top row 1-4, down the right 8, 12, the bottom row backwards 11, 10, 9, up to 5, then the middle 6, 7.",
        ],
        edge=[
            "After each side, move that boundary inward, and stop when the boundaries cross.",
        ],
    ),
    "single-number": dict(
        examples=[
            "2 appears twice and 1 once: 1. (XOR of everything: 2 ^ 2 ^ 1 = 1.)",
            "1 and 2 each appear twice; 4 is the odd one out: 4.",
        ],
        edge=[
            "XOR cancels pairs, so XOR all the numbers together.",
        ],
    ),
    "k-closest": dict(
        examples=[
            "Squared distances: (1, 3) is 1 + 9 = 10 and (-2, 2) is 4 + 4 = 8. The closer one is [-2, 2].",
            "Squared distances are 18, 26 and 20, so the two closest are [3, 3] (18) and [-2, 4] (20).",
        ],
        edge=[
            "Compare squared distances; there's no need for square roots.",
            "Ties go to the smaller x, then the smaller y.",
        ],
    ),
    "k-max-sum-combinations": dict(
        examples=[
            "The sums are 3 + 4 = 7, 2 + 4 = 6, 3 + 1 = 4 and 2 + 1 = 3. The two largest are [7, 6].",
            "The largest sums are 4 + 6 = 10, then 3 + 6 = 9 and 4 + 5 = 9, then 8: [10, 9, 9, 8].",
        ],
        edge=[
            "Equal sums from different index pairs count separately (the two 9s).",
        ],
    ),
    # ---- batch 8: daily questions for 4 Aug - 2 Oct 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "valid-parenthesis-string": dict(
        examples=[
            "\"()\" is already valid: true.",
            "Treat the * as empty and you get \"()\": true.",
        ],
        edge=[
            "A * can stand in for a missing \"(\": \"(*))\" is true.",
            "Order still matters: \")(\" is false, and \"(((*)\" is false because there aren't enough closers.",
            "Track the lowest and highest number of open brackets possible; fail if the highest drops below 0.",
        ],
    ),
    "reshape-matrix": dict(
        examples=[
            "Read 1, 2, 3, 4 row by row and pour them into 1 row of 4: [[1, 2, 3, 4]].",
            "2 x 4 needs 8 cells but there are only 4, so return the matrix unchanged: [[1, 2], [3, 4]].",
        ],
        edge=[
            "Reshaping works only when rows x columns stays the same.",
            "Element number k goes to row k / c, column k % c.",
        ],
    ),
    "grumpy-bookstore": dict(
        examples=[
            "Without the trick, minutes 0, 2, 4 and 6 are happy: 1 + 1 + 1 + 7 = 10. Staying calm for minutes 5-7 wins back 1 + 5 = 6 more grumpy-minute customers: 16.",
            "The owner isn't grumpy anyway, so the 1 customer is happy: 1.",
        ],
        edge=[
            "Count the always-happy customers once, then slide a window over the grumpy minutes to find the best place for the calm stretch.",
        ],
    ),
    "tower-of-hanoi": dict(
        examples=[
            "One disk goes straight from rod 1 to rod 3: [[1, 3]].",
            "Move the small disk out of the way to rod 2, move the big disk to rod 3, then put the small disk on top: [[1, 2], [1, 3], [2, 3]].",
        ],
        edge=[
            "n disks take 2^n - 1 moves: 3 disks take 7.",
            "Think recursively: move n - 1 disks to the spare rod, move the biggest, then move the n - 1 back on top.",
        ],
    ),
    "valid-palindrome-ii": dict(
        examples=[
            "\"aba\" is already a palindrome: true.",
            "Delete the b (or the c) and you get \"aca\" (or \"aba\"): true.",
        ],
        edge=[
            "One deletion isn't always enough: \"abc\" is false.",
            "At the first mismatch, try skipping the left character or the right one; one of them must leave a palindrome.",
        ],
    ),
    "symmetric-tree": dict(
        examples=[
            "The left side (2, with 3 then 4) mirrors the right side (2, with 4 then 3): true.",
            "Both 2s have their child 3 on the right, so the two sides aren't mirror images: false.",
        ],
        edge=[
            "A single node is symmetric.",
            "Compare the left subtree's left with the right subtree's right, and its right with the other's left.",
        ],
    ),
    "palindrome-number": dict(
        examples=[
            "121 reads the same backwards: true.",
            "Backwards, -121 reads 121-, which isn't the same: false.",
        ],
        edge=[
            "Numbers ending in 0 (other than 0 itself) are never palindromes: 10 is false.",
            "0 is a palindrome.",
        ],
    ),
    "lis": dict(
        examples=[
            "2, 3, 7, 18 (or 2, 5, 7, 101) increases at every step and has length 4. Nothing longer does.",
            "0, 1, 2, 3 picks values in order, skipping the second 0 and the first 3: 4.",
        ],
        edge=[
            "Strictly increasing means equal values don't count: [7, 7, 7] gives 1.",
            "A subsequence keeps the order but can skip elements.",
        ],
    ),
    "swap-nodes-in-pairs": dict(
        examples=[
            "Swap 1 with 2 and 3 with 4: [2, 1, 4, 3].",
            "An empty list stays empty: [].",
        ],
        edge=[
            "With an odd length, the last node has no partner and stays put: [1, 2, 3] becomes [2, 1, 3].",
            "Swap the nodes themselves, not just their values.",
        ],
    ),
    "continuous-subarray-sum": dict(
        examples=[
            "[2, 4] sums to 6, a multiple of 6, and has length 2: true. (The running sums 23 and 29 leave the same remainder 5 when divided by 6, and that is how you spot it.)",
            "The running sums 23, 25, 31, 35, 42 leave remainders 10, 12, 5, 9, 3 when divided by 13, all different, so no subarray works: false.",
        ],
        edge=[
            "The subarray needs at least 2 elements: [6] with k = 6 is false.",
            "0 counts as a multiple: [0, 0] with any k is true.",
        ],
    ),
    "highest-frequency-element": dict(
        examples=[
            "3 appears three times, more than anything else: 3.",
            "4 and 5 both appear twice; on a tie return the smaller: 4.",
        ],
        edge=[
            "With one element, that element is the answer.",
        ],
    ),
    "search-bst": dict(
        examples=[
            "2 is smaller than 4, so go left and find it. Return its whole subtree: [2, 1, 3].",
            "5 is bigger than 4, so go right to 7; 5 is smaller than 7, but 7 has no left child: [].",
        ],
        edge=[
            "Each step goes left or right, so you never search both sides.",
        ],
    ),
    "pascal-row": dict(
        examples=[
            "Row 2 is 1, 2, 1, and each inner number of row 3 is the sum of the two above it: [1, 3, 3, 1].",
            "Row 0 is just [1].",
        ],
        edge=[
            "Row 4 is [1, 4, 6, 4, 1].",
            "You can build the row in place by updating from the right, so earlier values aren't overwritten too soon.",
        ],
    ),
    "backspace-string-compare": dict(
        examples=[
            "\"ab#c\" becomes \"ac\" (the # deletes b) and \"ad#c\" also becomes \"ac\": true.",
            "Both strings delete everything they typed, leaving two empty strings: true.",
        ],
        edge=[
            "A # with nothing before it does nothing: \"a##c\" and \"#a#c\" both become \"c\".",
        ],
    ),
    "reverse-k-group": dict(
        examples=[
            "Reverse 1, 2 and 3, 4; the 5 is a group of fewer than 2, so it stays: [2, 1, 4, 3, 5].",
            "Reverse 1, 2, 3; the remaining 4, 5 is too short and stays: [3, 2, 1, 4, 5].",
        ],
        edge=[
            "k = 1 changes nothing.",
            "Check that k nodes remain before reversing a group.",
        ],
    ),
    "count-set-bits": dict(
        examples=[
            "11 in binary is 1011, which has three 1s: 3.",
            "128 is 10000000, a single 1: 1.",
        ],
        edge=[
            "0 has no 1 bits.",
            "n & (n - 1) clears the lowest 1 bit, so count how many times you can do that.",
        ],
    ),
    "unique-paths": dict(
        examples=[
            "Every path makes 2 moves down and 6 moves right, 8 moves in all. Choosing which 2 of the 8 are downs gives 28 paths.",
            "2 downs and 1 right: the right can come first, second or third, so 3 paths.",
        ],
        edge=[
            "A single row or column has exactly 1 path.",
            "Each cell's count is the cell above plus the cell to the left.",
        ],
    ),
    "set-matrix-zeroes": dict(
        examples=[
            "The 0 in the centre clears its row and its column: [[1, 0, 1], [0, 0, 0], [1, 0, 1]].",
            "The zeros at (0, 0) and (0, 3) clear row 0 and columns 0 and 3: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]].",
        ],
        edge=[
            "Find all the zeros first, then clear rows and columns; clearing as you go would spread new zeros.",
        ],
    ),
    "sort-012-list": dict(
        examples=[
            "One 0, two 1s and five 2s, linked in that order: [0, 1, 1, 2, 2, 2, 2, 2].",
            "Relink as 0, then 1, then the two 2s: [0, 1, 2, 2].",
        ],
        edge=[
            "Build three lists (0s, 1s, 2s) with dummy heads and join them; skip any list that is empty.",
        ],
    ),
    "kth-element-two-sorted": dict(
        examples=[
            "Merged, the values are 1, 2, 3, 4, 6, 7, 8, 9, 10. The 5th is 6.",
            "Merged, the smallest seven are 72, 86, 100, 112, 113, 119, 256. The 7th is 256.",
        ],
        edge=[
            "k can pick everything from one array; the binary search has to allow taking 0 elements from either side.",
        ],
    ),
    "sorted-array-to-bst": dict(
        examples=[
            "The middle value 0 becomes the root. On the left, [-10, -3] picks -10 (its left-middle) with -3 as its right child; on the right, [5, 9] picks 5 with 9 as its right child: [0, -10, 5, null, -3, null, 9].",
            "The left-middle of [1, 3] is 1, so 1 is the root and 3 goes to its right: [1, null, 3].",
        ],
        edge=[
            "Always taking the middle keeps the two halves within one node of each other, so the tree stays balanced.",
        ],
    ),
    "monotone-increasing-digits": dict(
        examples=[
            "10 has a 0 after a 1, so it isn't non-decreasing. The largest number below it that is: 9.",
            "1234 already goes up digit by digit, so it stays: 1234.",
        ],
        edge=[
            "At the first drop, lower that digit by one (moving left if that breaks order) and fill the rest with 9s: 332 becomes 299.",
        ],
    ),
    "bellman-ford": dict(
        examples=[
            "From 2, the edge 2 -> 0 gives vertex 0 a distance of 1, and then 0 -> 1 gives vertex 1 a distance of 1 + 5 = 6: [1, 6, 0].",
            "From 0, the single edge reaches 1 at cost 9: [0, 9].",
        ],
        edge=[
            "Unreachable vertices get 100000000.",
            "If a negative cycle is reachable, return [-1]: a cycle 0 -> 1 -> 0 with weights -1 and -1 gives [-1].",
        ],
    ),
    "flatten-to-list": dict(
        examples=[
            "Preorder visits 1, 2, 3, 4, 5, 6. Chain them through right pointers with every left pointer null: [1, null, 2, null, 3, null, 4, null, 5, null, 6].",
            "An empty tree stays empty: [].",
        ],
        edge=[
            "For each node, hang its right subtree under the rightmost node of its left subtree, then move the left subtree to the right.",
        ],
    ),
    "two-sum-less-than-k": dict(
        examples=[
            "34 + 24 = 58 is the largest pair sum under 60.",
            "The smallest pair, 10 + 20 = 30, is already 15 or more: -1.",
        ],
        edge=[
            "\"Less than\" is strict: a pair that equals k doesn't count.",
        ],
    ),
    "single-element-sorted": dict(
        examples=[
            "Every value is paired except 2: 2.",
            "Every value is paired except 10: 10.",
        ],
        edge=[
            "Before the single element, pairs start at even indices; after it, at odd ones. That is what makes binary search work.",
        ],
    ),
    "longest-harmonious-subsequence": dict(
        examples=[
            "Use the three 2s and the two 3s (max - min = 1): 5.",
            "Any two neighbouring values, like 1 and 2, give length 2.",
        ],
        edge=[
            "All-equal values aren't harmonious (the difference must be exactly 1): [1, 1, 1] gives 0.",
        ],
    ),
    "score-of-parentheses": dict(
        examples=[
            "\"()\" scores 1.",
            "\"(())\" wraps a \"()\", which doubles it: 2.",
        ],
        edge=[
            "Side by side scores add: \"()()\" is 2.",
            "Each \"()\" at depth d is worth 2^d: \"(()(()))\" is 2 + 4 = 6.",
        ],
    ),
    "kth-smallest-sorted-matrix": dict(
        examples=[
            "In order the values are 1, 5, 9, 10, 11, 12, 13, 13, 15. The 8th is 13.",
            "A single value: -5.",
        ],
        edge=[
            "Duplicates count separately (the two 13s).",
        ],
    ),
    "max-performance-team": dict(
        examples=[
            "Pick the engineers with speeds 10 and 5. Their slowest efficiency is 4, so the performance is (10 + 5) x 4 = 60.",
            "Add the engineer with speed 2 (efficiency 5). The minimum efficiency is still 4: (10 + 5 + 2) x 4 = 68.",
        ],
        edge=[
            "Up to k engineers, not exactly k; a smaller team can win.",
            "Go through engineers by efficiency, highest first; each one sets the team's minimum, and you keep the fastest k so far.",
        ],
    ),
    "n-queens-ii": dict(
        examples=[
            "On a 4 x 4 board there are exactly two layouts where no queen attacks another (mirror images of each other): 2.",
            "One queen on a 1 x 1 board: 1.",
        ],
        edge=[
            "Boards of size 2 and 3 have no solution: 0.",
            "Place one queen per row and track used columns and both diagonals (row + column and row - column).",
        ],
    ),
    "meeting-rooms": dict(
        examples=[
            "[0, 30] overlaps both other meetings: false.",
            "Sorted, [2, 4] ends before [7, 10] starts: true.",
        ],
        edge=[
            "A meeting ending when another starts is fine: [1, 5] and [5, 8] give true.",
        ],
    ),
    "subarrays-avg-threshold": dict(
        examples=[
            "An average of at least 4 over 3 numbers means a sum of at least 12. The window sums are 6, 6, 9, 12, 15, 18, so the last three qualify: 3.",
            "A sum of at least 15 is needed. The first six windows qualify (41, 53, 69, 83, 67, 43); the last two (14 and 10) don't: 6.",
        ],
        edge=[
            "Compare sums with k x threshold to avoid dividing.",
        ],
    ),
    "sliding-window-maximum": dict(
        examples=[
            "The windows are [1, 3, -1], [3, -1, -3], [-1, -3, 5], [-3, 5, 3], [5, 3, 6] and [3, 6, 7], with maximums 3, 3, 5, 5, 6, 7.",
            "One window holding 1: [1].",
        ],
        edge=[
            "Keep a deque of indices with decreasing values; drop indices that leave the window, and the front is the maximum.",
        ],
    ),
    "count-good-numbers": dict(
        examples=[
            "One digit at index 0, which must be even: 0, 2, 4, 6 or 8. That is 5.",
            "Indices 0 and 2 have 5 choices each, indices 1 and 3 have 4 primes each (2, 3, 5, 7): 5 x 4 x 5 x 4 = 400.",
        ],
        edge=[
            "Length 2 gives 5 x 4 = 20.",
            "n can be huge, so use fast exponentiation with the modulo.",
        ],
    ),
    "connect-ropes": dict(
        examples=[
            "Always join the two shortest: 2 + 3 = 5 (cost 5), 4 + 5 = 9 (cost 9), 6 + 9 = 15 (cost 15). Total 5 + 9 + 15 = 29.",
            "2 + 4 = 6, 6 + 6 = 12, 7 + 9 = 16, 12 + 16 = 28. Total 6 + 12 + 16 + 28 = 62.",
        ],
        edge=[
            "A single rope needs no joining: cost 0.",
            "Short ropes get counted again in every later join, so join them first (a min-heap does this).",
        ],
    ),
    "course-schedule-iii": dict(
        examples=[
            "In deadline order: 100 (done by day 100), 1000 (by 1100, deadline 1250), 200 (by 1300, deadline 1300). The 2000-day course would finish on day 3300, past 3200, so drop it: 3 courses.",
            "The single course takes 1 day and is due by day 2: 1.",
        ],
        edge=[
            "A course longer than its own deadline can never be taken.",
            "When a course doesn't fit, swap out the longest course taken so far if this one is shorter.",
        ],
    ),
    "triangle": dict(
        examples=[
            "2 -> 3 -> 5 -> 1 moves to an adjacent number each row and sums to 11, the smallest possible.",
            "A single number: -10.",
        ],
        edge=[
            "Work from the bottom up: each number adds the smaller of the two below it.",
        ],
    ),
    "generate-parentheses": dict(
        examples=[
            "There are five valid ways to arrange 3 pairs; in sorted order: ((())), (()()), (())(), ()(()), ()()().",
            "One pair can only be \"()\".",
        ],
        edge=[
            "Add \"(\" while fewer than n are open, and \")\" only when it closes something.",
        ],
    ),
    "beautiful-arrangement": dict(
        examples=[
            "[1, 2] works (1 divides 1, 2 divides 2), and so does [2, 1] (2 is divisible by 1, and 2 is divisible by 1): 2.",
            "The only arrangement is [1]: 1.",
        ],
        edge=[
            "n = 3 has 3 beautiful arrangements.",
            "Fill positions one by one and only try numbers that meet the rule for that position.",
        ],
    ),
    "merge-lists-palindrome": dict(
        examples=[
            "1, 2, 2, 1 reads the same both ways: true.",
            "1, 2 backwards is 2, 1: false.",
        ],
        edge=[
            "A single node is a palindrome.",
        ],
    ),
    "target-sum": dict(
        examples=[
            "To reach 3 from five 1s, exactly one of them must be negative, and there are 5 choices for which one: 5.",
            "+1 is the only way: 1.",
        ],
        edge=[
            "If total + target is odd, no assignment works: [1, 1] with target 1 gives 0.",
        ],
    ),
    "min-falling-path-sum": dict(
        examples=[
            "1 -> 5 -> 7 (or 1 -> 4 -> 8) sums to 13, the smallest. Each step goes straight down or diagonally.",
            "-19 then -40 (diagonally down-left): -59.",
        ],
        edge=[
            "Edge columns have only two cells above them to choose from.",
        ],
    ),
    "total-hamming-distance": dict(
        examples=[
            "4 = 0100, 14 = 1110, 2 = 0010. Each pair differs in 2 bits, and there are 3 pairs: 6.",
            "4 and 14 differ in 2 bits (twice, for both 4s), and the two 4s don't differ: 4.",
        ],
        edge=[
            "For each bit position, (count of 1s) x (count of 0s) pairs differ there; add these up instead of comparing every pair.",
        ],
    ),
    "count-vowels": dict(
        examples=[
            "\"Hello World\" has e, o and o: 3.",
            "\"rhythm\" has no a, e, i, o or u (y doesn't count): 0.",
        ],
        edge=[
            "Upper-case vowels count too.",
        ],
    ),
    "first-last-position": dict(
        examples=[
            "8 appears at indices 3 and 4: [3, 4].",
            "6 doesn't appear: [-1, -1].",
        ],
        edge=[
            "Two binary searches: one that keeps going left after a match, and one that keeps going right.",
        ],
    ),
    "reverse-only-letters": dict(
        examples=[
            "The letters a, b, c, d reverse to d, c, b, a, and the dash stays in place: \"dc-ba\".",
            "The letters reverse while every dash keeps its position: \"j-Ih-gfE-dCba\".",
        ],
        edge=[
            "Two pointers from both ends, each skipping anything that isn't a letter.",
        ],
    ),
    "sum-without-plus": dict(
        examples=[
            "1 ^ 2 = 3, and there are no carries (1 & 2 = 0): 3.",
            "2 ^ 3 = 1 with a carry of (2 & 3) << 1 = 4. Then 1 ^ 4 = 5 with no carry: 5.",
        ],
        edge=[
            "Negative numbers work too, thanks to two's complement: -2 + 3 = 1.",
        ],
    ),
    "total-cost-hire-k": dict(
        examples=[
            "Round 1: the cheapest among the first four and last four is 2, and the tie goes to the lower index (3). Round 2: the other 2 (index 5). Round 3: seven workers remain, so all are candidates, and the cheapest is 7. Total 2 + 2 + 7 = 11.",
            "All four workers are candidates. Hire 1 (index 0), then the other 1, then 2: 4.",
        ],
        edge=[
            "When the two candidate windows overlap, every remaining worker is a candidate.",
            "On a tie, the smaller index wins.",
        ],
    ),
    "furthest-building": dict(
        examples=[
            "Use the ladder on the climb of 5 (2 -> 7) and 3 bricks on 6 -> 9, leaving 2 bricks. The next climb, 9 -> 14, needs 5, so you stop at index 4.",
            "The climbs before index 7 are 8, 5, 15 and 2. Use the ladders on 15 and 8, and bricks on 5 + 2 = 7. The next climb of 16 can't be covered: index 7.",
        ],
        edge=[
            "Save ladders for the biggest climbs: keep the climbs in a min-heap and pay bricks for the smallest whenever you run out of ladders.",
        ],
    ),
    "reverse-words": dict(
        examples=[
            "The words in reverse order: \"blue is sky the\".",
            "Leading and trailing spaces are dropped: \"world hello\".",
        ],
        edge=[
            "Several spaces between words become a single space.",
        ],
    ),
    "fizz-buzz": dict(
        examples=[
            "1 and 2 stay as numbers; 3 is a multiple of 3: [\"1\", \"2\", \"Fizz\"].",
            "Add 4 and then \"Buzz\" for 5: [\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"].",
        ],
        edge=[
            "Check 15 first, so 15 becomes \"FizzBuzz\" and not just \"Fizz\".",
        ],
    ),
    "cells-with-odd-values": dict(
        examples=[
            "Rows 0 and 1 are each incremented once and column 1 twice. A cell is odd when its row and column counts add to an odd number: every row count is 1 and every column count is even, so all 6 cells are odd.",
            "Every row and column is incremented once, so every cell gets 2: 0 odd cells.",
        ],
        edge=[
            "Only the parity of each row and column count matters.",
        ],
    ),
    "single-number-ii": dict(
        examples=[
            "2 appears three times and 3 once: 3.",
            "0 and 1 each appear three times, 99 once: 99.",
        ],
        edge=[
            "Count each bit position modulo 3; the bits left over belong to the single number.",
        ],
    ),
    "close-strings": dict(
        examples=[
            "\"bca\" is a rearrangement of \"abc\", which swaps can do: true.",
            "The lengths differ, and no operation changes the length: false.",
        ],
        edge=[
            "Both strings need the same set of letters and the same collection of counts: \"cabbba\" and \"abbccc\" are close.",
            "A letter can't appear from nowhere: \"ab\" and \"aa\" aren't close.",
        ],
    ),
    "min-depth": dict(
        examples=[
            "9 is a leaf right under the root, so the shortest path has 2 nodes.",
            "The tree is a single chain, so the only leaf is 6, five nodes down: 5.",
        ],
        edge=[
            "A node with one child isn't a leaf, so don't stop at the missing side.",
        ],
    ),
    "largest-rectangle-histogram": dict(
        examples=[
            "The bars of height 5 and 6 side by side hold a rectangle 5 tall and 2 wide: 10.",
            "Either the 4 alone (4 x 1) or both bars at height 2 (2 x 2): 4.",
        ],
        edge=[
            "Equal bars combine: [3, 3, 3] gives 9.",
            "Each bar's best rectangle reaches out to the nearest shorter bar on each side.",
        ],
    ),
    # ---- batch 9: daily questions for 3 Oct - 1 Dec 2027 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "defuse-the-bomb": dict(
        examples=[
            "Each value becomes the sum of the next 3, wrapping round: 7 + 1 + 4 = 12, 1 + 4 + 5 = 10, 4 + 5 + 7 = 16 and 5 + 7 + 1 = 13.",
            "k = 0 turns every value into 0: [0, 0, 0, 0].",
        ],
        edge=[
            "Negative k sums the previous values instead: [2, 4, 9, 3] with k = -2 gives [12, 5, 6, 13].",
            "Use modulo on the indices so the window wraps round the circle.",
        ],
    ),
    "sum-of-unique": dict(
        examples=[
            "1 and 3 appear once and 2 appears twice: 1 + 3 = 4.",
            "Nothing appears exactly once: 0.",
        ],
        edge=[
            "Count first, then add only values with a count of 1.",
        ],
    ),
    "xor-1-to-n": dict(
        examples=[
            "1 ^ 2 = 3, ^ 3 = 0, ^ 4 = 4, ^ 5 = 1. (5 % 4 = 1, and the pattern says 1.)",
            "Just 1: 1.",
        ],
        edge=[
            "The result repeats every 4: n, 1, n + 1, 0 for n % 4 = 0, 1, 2, 3. So n = 4 gives 4 and n = 3 gives 0.",
        ],
    ),
    "dota2-senate": dict(
        examples=[
            "The R senator votes first and bans the D: \"Radiant\".",
            "R bans the first D, but the second D then bans R: \"Dire\".",
        ],
        edge=[
            "The best move is always to ban the next opposing senator in line: \"DDRRR\" is won by Dire.",
            "A senator who acts goes to the back of the queue for the next round.",
        ],
    ),
    "partition-around-pivot": dict(
        examples=[
            "Values below 10 in order (9, 5, 3), then the two 10s, then the bigger values in order (12, 14): [9, 5, 3, 10, 10, 12, 14].",
            "-3 is below 2, then 2, then 4 and 3 in their original order: [-3, 2, 4, 3].",
        ],
        edge=[
            "Keep each group's original order; this is not a sort.",
        ],
    ),
    "max-product-three": dict(
        examples=[
            "There are only three numbers: 1 x 2 x 3 = 6.",
            "The three largest: 2 x 3 x 4 = 24.",
        ],
        edge=[
            "Two big negatives can win: in [-10, -10, 1, 3, 2] the best is -10 x -10 x 3 = 300.",
            "So compare the three largest with the two smallest times the largest.",
        ],
    ),
    "max-sum-k": dict(
        examples=[
            "The windows of 3 sum to 8, 7, 9 and 6. The largest is 9 (5 + 1 + 3).",
            "The windows of 2 sum to 5, 7, 5 and 6. The largest is 7 (3 + 4).",
        ],
        edge=[
            "Slide the window: add the new element and subtract the one that left, instead of re-adding k numbers.",
        ],
    ),
    "car-pooling": dict(
        examples=[
            "Between km 3 and 5 both trips are in the car: 2 + 3 = 5 people, more than 4: false.",
            "The same trips peak at 5 people, which fits a capacity of 5: true.",
        ],
        edge=[
            "Passengers leave at km `to` before new ones get on there: [[2, 1, 5], [3, 5, 7]] fits a capacity of 3.",
        ],
    ),
    "aggressive-cows": dict(
        examples=[
            "Sorted, the stalls are 0, 3, 4, 7, 9, 10. Cows at 0, 3, 7 and 10 are at least 3 apart. A gap of 4 would fit only three cows (0, 4, 9): 3.",
            "With 2 cows, use the two ends, 1 and 6: 5.",
        ],
        edge=[
            "Sort the stalls first. Then binary search the gap and place cows greedily from the left.",
        ],
    ),
    "toeplitz-matrix": dict(
        examples=[
            "Every diagonal running down to the right holds one value (1, 1, 1 / 2, 2, 2 / 5, 5 / ...): true.",
            "The main diagonal has 1 then 2: false.",
        ],
        edge=[
            "Just check that each cell equals the one up and to its left.",
        ],
    ),
    "word-search-ii": dict(
        examples=[
            "\"oath\" traces o -> a -> t -> h through neighbouring cells, and \"eat\" traces e -> a -> t along the second row from the right. \"pea\" has no p, and no a sits next to the r for \"rain\": [\"eat\", \"oath\"].",
            "\"abcb\" would need c next to b and then the same b again; neither works: [].",
        ],
        edge=[
            "A cell can't be reused within one word.",
            "A trie of all the words lets one search of the board find every word at once.",
        ],
    ),
    "single-number-iii": dict(
        examples=[
            "1 and 2 appear twice; 3 and 5 once: [3, 5]. (XOR of everything is 3 ^ 5 = 6, and splitting the numbers by bit 1 of 6 separates 3 from 5.)",
            "Both values appear once: [-1, 0].",
        ],
        edge=[
            "Return the two values in increasing order.",
        ],
    ),
    "array-partition": dict(
        examples=[
            "Sorted: 1, 2, 3, 4. Pair neighbours: min(1, 2) + min(3, 4) = 1 + 3 = 4.",
            "Sorted: 1, 2, 2, 5, 6, 6. Pairs (1, 2), (2, 5), (6, 6) give 1 + 2 + 6 = 9.",
        ],
        edge=[
            "Pairing neighbours in sorted order wastes the least, so take every other element.",
        ],
    ),
    "min-difference-k-scores": dict(
        examples=[
            "One score: the difference is 0.",
            "Sorted: 1, 4, 7, 9. The closest pair is 7 and 9: 2.",
        ],
        edge=[
            "After sorting, the best k scores are always next to each other.",
        ],
    ),
    "job-sequencing": dict(
        examples=[
            "Take the 40 job in slot 1. The 30 and 10 jobs also need slot 1, which is taken. The 20 job fits slot 4. Two jobs, 40 + 20 = 60: [2, 60].",
            "Take 100 in slot 2 and 27 in slot 1. Every other job needs slot 1 or 2, so stop: two jobs, 127 profit.",
        ],
        edge=[
            "Put each job in the latest free slot before its deadline, so earlier slots stay open for jobs due sooner.",
        ],
    ),
    "remove-covered-intervals": dict(
        examples=[
            "[3, 6] lies inside [2, 8], so it goes. [1, 4] and [2, 8] remain: 2.",
            "[2, 3] lies inside [1, 4]: 1 remains.",
        ],
        edge=[
            "Sort by start, and for equal starts put the longer interval first.",
        ],
    ),
    "toggle-kth-bit": dict(
        examples=[
            "10 is 1010. Bit 1 (worth 2) is 1, and flipping it gives 1000, which is 8.",
            "Bit 2 (worth 4) is 0, and flipping it gives 1110, which is 14.",
        ],
        edge=[
            "XOR with 1 << k flips just that bit.",
        ],
    ),
    "isomorphic-strings": dict(
        examples=[
            "e -> a and g -> d turn \"egg\" into \"add\": true.",
            "o would have to become both a and r: false.",
        ],
        edge=[
            "Two letters can't map to the same letter: \"ab\" and \"aa\" are false.",
        ],
    ),
    "merge-intervals": dict(
        examples=[
            "[1, 3] and [2, 6] overlap and merge into [1, 6]; the others stay apart: [[1, 6], [8, 10], [15, 18]].",
            "[1, 4] and [4, 5] touch, so they merge: [[1, 5]].",
        ],
        edge=[
            "Sort by start first; then each interval either extends the last merged one or starts a new one.",
        ],
    ),
    "first-unique-char": dict(
        examples=[
            "\"l\" appears once and comes first: 0.",
            "l, o and e repeat; \"v\" at index 2 is the first letter that appears once: 2.",
        ],
        edge=[
            "If every letter repeats, return -1.",
        ],
    ),
    "search-2d-matrix-ii": dict(
        examples=[
            "Start at the top-right (15). It's too big, so move left past 11, 7 and 4. 4 is too small, so move down: 5 is found: true.",
            "Following the same rule never lands on 20: false.",
        ],
        edge=[
            "From the top-right, every step rules out a whole row or column.",
        ],
    ),
    "check-kth-bit": dict(
        examples=[
            "5 is 101; bit 0 is 1: true.",
            "Bit 1 of 101 is 0: false.",
        ],
        edge=[
            "(n >> k) & 1 is 1 exactly when bit k is set.",
        ],
    ),
    "bag-of-tokens": dict(
        examples=[
            "You can't afford the 100 token, and playing it face down needs a score to give up: 0.",
            "Play 100 face up (power 50, score 1). The 200 is too expensive, and trading the point back gains nothing: 1.",
        ],
        edge=[
            "Buy points with the cheapest tokens; when stuck, trade a point for the most expensive token's power.",
            "Never end on a face-down play: it only loses a point.",
        ],
    ),
    "top-view": dict(
        examples=[
            "From above you see 2 on the left, 1 in the middle and 3 on the right: [2, 1, 3].",
            "Columns -2 to 2 first show 40, 20, 10, 30 and 100. 60 and 90 are in column 0, hidden behind 10: [40, 20, 10, 30, 100].",
        ],
        edge=[
            "Record a column only the first time breadth-first search reaches it.",
        ],
    ),
    "valid-sudoku": dict(
        examples=[
            "No digit repeats in any row, column or 3 x 3 box: true.",
            "The top-left 8 repeats the 8 further down its column (and in its box): false.",
        ],
        edge=[
            "Empty cells (\".\") are ignored, and the board doesn't need to be solvable.",
            "Box index = (row / 3) x 3 + column / 3.",
        ],
    ),
    "max-consecutive-ones-iii": dict(
        examples=[
            "Flip the zeros at indices 5 and 10: indices 5 to 10 become six 1s in a row: 6.",
            "Flip the zeros at indices 4, 5 and 9: indices 2 to 11 become ten 1s in a row: 10.",
        ],
        edge=[
            "Grow the window, and shrink it from the left whenever it holds more than k zeros.",
        ],
    ),
    "floor-and-ceil": dict(
        examples=[
            "The largest value at most 5 is 4, and the smallest at least 5 is 7: [4, 7].",
            "8 is in the array, so it is both: [8, 8].",
        ],
        edge=[
            "If x is below everything there is no floor: [3, 4] with x = 1 gives [-1, 3].",
        ],
    ),
    "kth-symbol-grammar": dict(
        examples=[
            "Row 1 is \"0\": 0.",
            "Row 2 is \"01\", and its first symbol is 0.",
        ],
        edge=[
            "Row 3 is \"0110\", so position 3 is 1.",
            "Symbol k comes from symbol (k + 1) / 2 of the row above, flipped when k is even; no need to build the row.",
        ],
    ),
    "highest-altitude": dict(
        examples=[
            "The altitudes are 0, -5, -4, 1, 1, -6. The highest is 1.",
            "The altitudes are 0, -4, -7, -9, -10, -6, -3, -1. The start, 0, is the highest.",
        ],
        edge=[
            "Include the starting altitude 0; the biker may never climb above it.",
        ],
    ),
    "palindrome-recursive": dict(
        examples=[
            "m = m, a = a, and the middle d stands alone: true.",
            "h and o differ at the ends: false.",
        ],
        edge=[
            "A single character is a palindrome; that is where the recursion stops.",
        ],
    ),
    "fractional-knapsack": dict(
        examples=[
            "By value per kg the items are worth 6, 5 and 4. Take all of the first two (weight 30, value 160), then 20 of the last item's 30 kg, worth 2/3 x 120 = 80. Total 240.",
            "Both items weigh 30 in total, which fits: 60 + 100 = 160.",
        ],
        edge=[
            "Take items in order of value per unit of weight; only the last one may be cut.",
        ],
    ),
    "balanced-tree": dict(
        examples=[
            "The left side has height 1 and the right side 2; they differ by 1 and every node below is fine too: true.",
            "Under the root, the left side is 3 levels deep and the right only 1: false.",
        ],
        edge=[
            "Every node must be balanced, not just the root.",
            "Return -1 from the height function as soon as something is unbalanced, so you only walk the tree once.",
        ],
    ),
    "largest-odd-number": dict(
        examples=[
            "The last odd digit is the 5, so the best substring is everything up to it: \"5\".",
            "Every digit is even, so no substring is odd: \"\".",
        ],
        edge=[
            "If the last digit is odd, the whole string is the answer: \"35427\".",
        ],
    ),
    "combination-sum-iii": dict(
        examples=[
            "Three different digits adding to 7: only 1 + 2 + 4.",
            "Three different digits adding to 9: 1 + 2 + 6, 1 + 3 + 5 and 2 + 3 + 4.",
        ],
        edge=[
            "If no combination exists, return an empty list: 4 digits can't add up to 1.",
        ],
    ),
    "delete-middle-node": dict(
        examples=[
            "7 nodes, so the middle is index 3 (value 7): [1, 3, 4, 1, 2, 6].",
            "4 nodes, so the middle is index 2 (value 3): [1, 2, 4].",
        ],
        edge=[
            "A single node becomes an empty list; two nodes [1, 2] become [1].",
        ],
    ),
    "count-subsets-sum-k": dict(
        examples=[
            "{2, 8}, {10} and {5, 2, 3} each add up to 10: 3.",
            "{2, 5, 3}, {5, 1, 4} and {2, 1, 4, 3} add up to 10: 3.",
        ],
        edge=[
            "Zeros double the count, because each subset can include or skip them: [0, 1] with k = 1 gives 2.",
        ],
    ),
    "check-sorted": dict(
        examples=[
            "Each value is at least the one before it (equal 2s are fine): true.",
            "3 comes before the smaller 1: false.",
        ],
        edge=[
            "Non-decreasing means equal neighbours are allowed.",
        ],
    ),
    "neighboring-xor": dict(
        examples=[
            "The XOR of all derived values is 1 ^ 1 ^ 0 = 0, so an original exists (for example [0, 1, 0]): true.",
            "1 ^ 1 = 0 again, and the original [0, 1] works: true.",
        ],
        edge=[
            "Each original value appears in exactly two derived values, so they all cancel: if the XOR of derived is 1, it's impossible. [1, 0] gives false.",
        ],
    ),
    "squares-sorted": dict(
        examples=[
            "Squares are 16, 1, 0, 9, 100; sorted: [0, 1, 9, 16, 100].",
            "Squares are 49, 9, 4, 9, 121; sorted: [4, 9, 9, 49, 121].",
        ],
        edge=[
            "The biggest square is always at one of the two ends, so fill the result from the back with two pointers.",
        ],
    ),
    "stock-span": dict(
        examples=[
            "75's span covers 60, 70, 60 and itself (4 days) and stops at 80. 85 reaches back over everything after 100: 6. In full: [1, 1, 1, 2, 1, 4, 6].",
            "5 covers 4 and itself (2); 90 covers 10, 4, 5 and itself (4); 120 covers all five (5); 80 just itself (1).",
        ],
        edge=[
            "A stack of (price, span) pairs lets each day absorb the spans of smaller earlier prices.",
        ],
    ),
    "rod-cutting": dict(
        examples=[
            "Cut into lengths 2 and 6: 5 + 17 = 22, the best of all ways to cut 8.",
            "Length-1 pieces are worth 3 each, so eight of them give 24.",
        ],
        edge=[
            "Not cutting at all is also an option: the whole rod sells for its listed price.",
        ],
    ),
    "ways-to-make-fair-array": dict(
        examples=[
            "Removing index 1 leaves [2, 6, 4]: even positions 2 + 4 = 6, odd position 6. No other removal works: 1.",
            "Removing any one leaves [1, 1], which is fair: 3.",
        ],
        edge=[
            "After a removal, everything to its right switches between even and odd positions.",
        ],
    ),
    "decode-string": dict(
        examples=[
            "3[a] is \"aaa\" and 2[bc] is \"bcbc\": \"aaabcbc\".",
            "Inside first: 2[c] is \"cc\", so a2[c] is \"acc\", and 3 copies give \"accaccacc\".",
        ],
        edge=[
            "Numbers can have more than one digit, like 10[a].",
        ],
    ),
    "sum-of-beauty": dict(
        examples=[
            "The substrings with a non-zero beauty are \"aab\", \"aabc\", \"aabcb\", \"abcb\" and \"bcb\", each with beauty 1: 5.",
            "Adding up the beauty of every substring the same way gives 17.",
        ],
        edge=[
            "A substring where every letter appears equally often has beauty 0.",
        ],
    ),
    "fair-cookies": dict(
        examples=[
            "Give one child 8 + 15 + 8 = 31 and the other 10 + 20 = 30. The bigger share is 31, and no split does better.",
            "Split into [6, 1], [3, 2, 2] and [4, 1, 2]: everyone gets 7.",
        ],
        edge=[
            "Every bag must go to someone, and bags can't be split.",
        ],
    ),
    "number-complement": dict(
        examples=[
            "5 is 101; flipping each bit gives 010, which is 2.",
            "1 is 1; flipped it is 0.",
        ],
        edge=[
            "Only flip bits up to the highest 1; leading zeros don't count.",
        ],
    ),
    "reverse-array-recursive": dict(
        examples=[
            "Swap 1 and 5, then 2 and 4, and the middle 3 stays: [5, 4, 3, 2, 1].",
            "One element is already reversed: [7].",
        ],
        edge=[
            "Stop when the two ends meet or cross.",
        ],
    ),
    "merge-k-sorted-arrays": dict(
        examples=[
            "Repeatedly take the smallest front value among the three rows: [1, 1, 2, 3, 4, 4, 5, 6].",
            "The rows follow each other already: [1, 2, 3, 4, 5, 6, 7, 8, 9].",
        ],
        edge=[
            "A min-heap holding each row's next value gives the smallest in O(log k).",
        ],
    ),
    "largest-local-values": dict(
        examples=[
            "The four 3 x 3 blocks have maximums 9, 9, 8 and 6: [[9, 9], [8, 6]].",
            "Every 3 x 3 block contains the 2 in the centre: all 2s.",
        ],
        edge=[
            "An n x n grid gives an (n - 2) x (n - 2) result.",
        ],
    ),
    "maximum-units-truck": dict(
        examples=[
            "Take the 1 box with 3 units, the 2 boxes with 2 units and 1 box with 1 unit: 3 + 4 + 1 = 8.",
            "Most units first: 5 boxes x 10, 3 boxes x 9, then 2 of the boxes with 7: 50 + 27 + 14 = 91.",
        ],
        edge=[
            "If everything fits, take everything.",
        ],
    ),
    "count-occurrences": dict(
        examples=[
            "3 fills indices 2 to 5: 4 times.",
            "2 fills indices 2 to 6: 5 times.",
        ],
        edge=[
            "If x isn't there, the answer is 0.",
            "Count = upper bound - lower bound, two binary searches.",
        ],
    ),
    "unique-digit-numbers": dict(
        examples=[
            "Of the 100 numbers from 0 to 99, only 11, 22, ..., 99 repeat a digit: 100 - 9 = 91.",
            "Only 0 is below 10^0 = 1: 1.",
        ],
        edge=[
            "With k digits there are 9 x 9 x 8 x ... choices (no leading zero, no repeats). n = 3 gives 1 + 9 + 81 + 648 = 739.",
        ],
    ),
    "book-allocation": dict(
        examples=[
            "Give one student 12 + 34 + 67 = 113 and the other 90. Every other split leaves someone with more than 113.",
            "Split as [25, 46], [28], [49], [24]: the most anyone reads is 71.",
        ],
        edge=[
            "More students than books is impossible: -1.",
            "Binary search the maximum pages and check, greedily, how many students it needs.",
        ],
    ),
    "contiguous-array": dict(
        examples=[
            "[0, 1] has one of each: 2.",
            "[0, 1] (or [1, 0]) is balanced; the whole array has two 0s: 2.",
        ],
        edge=[
            "If no subarray is balanced, the answer is 0.",
            "Count 0 as -1: a balanced subarray sits between two equal running sums.",
        ],
    ),
    "kth-largest-stream": dict(
        examples=[
            "After adding 3 the values are 2, 3, 4, 5, 8 and the 3rd largest is 4. Adding 5 makes it 5, 10 keeps it 5, 9 makes it 8, and 4 keeps it 8: [4, 5, 5, 8, 8].",
            "With k = 1 it is the running maximum: -3, -2, -2, 0, 4.",
        ],
        edge=[
            "A min-heap of size k keeps the k largest; its top is the answer.",
        ],
    ),
    "count-smaller-after-self": dict(
        examples=[
            "To the right of 5 are 2 and 1 (2 smaller); of 2 just 1 (1); of 6 just 1 (1); of 1 nothing (0): [2, 1, 1, 0].",
            "A single element has nothing to its right: [0].",
        ],
        edge=[
            "Merge sort with indices counts these in O(n log n).",
        ],
    ),
    "subarrays-k-different": dict(
        examples=[
            "The subarrays with exactly two different values are [1, 2], [2, 1], [1, 2], [2, 3], [1, 2, 1], [2, 1, 2] and [1, 2, 1, 2]: 7.",
            "[1, 2, 1, 3], [2, 1, 3] and [1, 3, 4] each have three different values: 3.",
        ],
        edge=[
            "exactly(k) = atMost(k) - atMost(k - 1), two sliding windows.",
        ],
    ),
    # ---- batch 10: daily questions for 2 Dec 2027 - 30 Jan 2028 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "palindrome-partitioning": dict(
        examples=[
            "Splitting into single letters gives a|a|b, and since \"aa\" is a palindrome, aa|b works too. \"aab\" itself isn't a palindrome: [\"a|a|b\", \"aa|b\"].",
            "A single letter has one split: [\"a\"].",
        ],
        edge=[
            "The whole string counts when it is a palindrome: \"aba\" gives [\"a|b|a\", \"aba\"].",
        ],
    ),
    "prefix-common-array": dict(
        examples=[
            "After 1 element: {1} and {3} share nothing (0). After 2: both have 1 and 3 (2). Then 2 joins both (3), then 4 (4): [0, 2, 3, 4].",
            "After 1 element: 2 vs 3 (0). After 2: {2, 3} and {3, 1} share 3 (1). After 3 both hold everything (3): [0, 1, 3].",
        ],
        edge=[
            "A number becomes common the moment it has been seen in both arrays, so count sightings and add 1 when a count reaches 2.",
        ],
    ),
    "expression-add-operators": dict(
        examples=[
            "1 + 2 + 3 = 6 and 1 * 2 * 3 = 6. Sorted (* comes before +): [\"1*2*3\", \"1+2+3\"].",
            "2 * 3 + 2 = 8 and 2 + 3 * 2 = 8 (multiplication first): [\"2*3+2\", \"2+3*2\"].",
        ],
        edge=[
            "No operand may start with 0 unless it is 0 itself: \"105\" with target 5 gives \"1*0+5\" and \"10-5\", but never \"1*05\".",
            "Carry the last operand so a * can undo it and multiply instead.",
        ],
    ),
    "sum-digits": dict(
        examples=[
            "1 + 2 + 3 + 4 = 10.",
            "0 has a single digit, 0.",
        ],
        edge=[
            "n % 10 is the last digit and n / 10 drops it; recurse until n is 0.",
        ],
    ),
    "valid-palindrome": dict(
        examples=[
            "Keep only letters and digits, in lower case: \"amanaplanacanalpanama\", which reads the same backwards: true.",
            "\"raceacar\" backwards is \"racaecar\": false.",
        ],
        edge=[
            "A string with no letters or digits, like \" \", is empty after cleaning, which counts as a palindrome.",
            "Digits count: \"0P\" is false.",
        ],
    ),
    "letter-combinations-phone": dict(
        examples=[
            "2 gives a, b or c and 3 gives d, e or f. Every pairing, in order: ad, ae, af, bd, be, bf, cd, ce, cf.",
            "No digits, no combinations: [].",
        ],
        edge=[
            "7 and 9 have four letters each, so they multiply the count by 4.",
        ],
    ),
    "longest-palindromic-substring": dict(
        examples=[
            "\"bab\" and \"aba\" are both 3 long; \"bab\" starts first: \"bab\".",
            "\"bb\" is the longest palindrome: \"bb\".",
        ],
        edge=[
            "Expand around every centre, including the gaps between letters, so even-length palindromes like \"bb\" are found.",
        ],
    ),
    "move-zeroes": dict(
        examples=[
            "Keep 1, 3, 12 in order and push the zeros to the end: [1, 3, 12, 0, 0].",
            "A single 0 stays: [0].",
        ],
        edge=[
            "Copy each non-zero forward with a write pointer, then fill the rest with zeros.",
        ],
    ),
    "find-duplicate-number": dict(
        examples=[
            "2 appears twice: 2.",
            "3 appears twice: 3.",
        ],
        edge=[
            "The duplicate can repeat many times: [2, 2, 2, 2, 2] gives 2.",
            "Without changing the array or using extra space: follow i -> nums[i] like a linked list and find where the cycle starts.",
        ],
    ),
    "second-largest": dict(
        examples=[
            "The largest is 35 and the next distinct value is 34.",
            "Every value is 10, so there is no second distinct value: -1.",
        ],
        edge=[
            "Copies of the largest don't count: [5, 5, 4] gives 4.",
        ],
    ),
    "product-except-self": dict(
        examples=[
            "Leave out each number in turn: 2 x 3 x 4 = 24, 1 x 3 x 4 = 12, 1 x 2 x 4 = 8, 1 x 2 x 3 = 6.",
            "The 0 makes every product 0 except the one that leaves it out: -1 x 1 x -3 x 3 = 9. So [0, 0, 9, 0, 0].",
        ],
        edge=[
            "Two zeros make everything 0: [0, 0, 2] gives [0, 0, 0].",
            "Multiply the product of everything to the left by everything to the right, with no division.",
        ],
    ),
    "max-ice-cream": dict(
        examples=[
            "Buy the cheapest first: 1 + 1 + 2 + 3 = 7 coins for 4 bars.",
            "Even the cheapest bar costs 6, more than 5 coins: 0.",
        ],
        edge=[
            "Buying the cheapest bars first always gets the most bars.",
        ],
    ),
    "longest-zero-sum-subarray": dict(
        examples=[
            "-2 + 2 - 8 + 1 + 7 = 0, which is 5 elements long, the longest zero-sum stretch.",
            "Every number is positive, so no subarray sums to 0: 0.",
        ],
        edge=[
            "Two equal running sums enclose a zero-sum subarray; remember where each sum first appeared.",
        ],
    ),
    "character-replacement": dict(
        examples=[
            "Change both B's to A: \"AAAA\", 4 long.",
            "Change the B in \"AABA\" to get \"AAAA\": 4.",
        ],
        edge=[
            "A window is fine while its length minus the count of its most common letter is at most k.",
        ],
    ),
    "build-from-pre-in": dict(
        examples=[
            "Preorder starts with the root, 3. In the inorder list, 9 is left of 3 and 15, 20, 7 are right of it. The right part's root is 20 (next in preorder), with 15 and 7 as its children: [3, 9, 20, null, null, 15, 7].",
            "A single node: [-1].",
        ],
        edge=[
            "Map each value to its inorder index so each split is O(1).",
        ],
    ),
    "union-sorted": dict(
        examples=[
            "Every value from either array, once each: [1, 2, 3, 4, 5].",
            "1 and 2 from the first, 3 from the second, each once: [1, 2, 3].",
        ],
        edge=[
            "Skip a value equal to the last one written, even within the same array.",
        ],
    ),
    "next-permutation": dict(
        examples=[
            "The next arrangement after 1, 2, 3 in dictionary order is 1, 3, 2.",
            "3, 2, 1 is the largest arrangement, so wrap round to the smallest: [1, 2, 3].",
        ],
        edge=[
            "Duplicates are fine: after [1, 1, 5] comes [1, 5, 1].",
        ],
    ),
    "sum-of-square-numbers": dict(
        examples=[
            "1^2 + 2^2 = 1 + 4 = 5: true.",
            "The squares at most 3 are 0 and 1, and no two of them add to 3: false.",
        ],
        edge=[
            "a and b can be 0: 0 = 0 + 0 and 4 = 0 + 4 are both true.",
        ],
    ),
    "four-sum-ii": dict(
        examples=[
            "1 + (-2) + (-1) + 2 = 0 and 2 + (-1) + (-1) + 0 = 0: 2 tuples.",
            "0 + 0 + 0 + 0 = 0: 1 tuple.",
        ],
        edge=[
            "Count every sum of the first two arrays in a map, then look up the negative of each sum of the last two.",
        ],
    ),
    "fibonacci": dict(
        examples=[
            "F(2) = F(1) + F(0) = 1 + 0 = 1.",
            "F(3) = F(2) + F(1) = 1 + 1 = 2.",
        ],
        edge=[
            "F(0) = 0.",
            "F(10) = 55. Plain recursion recomputes values many times; keep the last two instead.",
        ],
    ),
    "sum-odd-length-subarrays": dict(
        examples=[
            "Length 1: the elements add to 15. Length 3: [1, 4, 2] + [4, 2, 5] + [2, 5, 3] = 7 + 11 + 10 = 28. Length 5: the whole array, 15. Total 15 + 28 + 15 = 58.",
            "Only the two single elements have odd length: 1 + 2 = 3.",
        ],
        edge=[
            "Each element is in a fixed number of odd-length subarrays, which gives an O(n) formula.",
        ],
    ),
    "lca-binary-tree": dict(
        examples=[
            "5 is in the left subtree and 1 in the right, so they meet at the root: 3.",
            "4 is below 5, so 5 is its own and 4's lowest common ancestor: 5.",
        ],
        edge=[
            "A node counts as its own ancestor.",
        ],
    ),
    "base-7": dict(
        examples=[
            "100 = 2 x 49 + 0 x 7 + 2, so in base 7 it is \"202\".",
            "7 is \"10\" in base 7; keep the minus sign: \"-10\".",
        ],
        edge=[
            "0 is \"0\".",
        ],
    ),
    "four-sum": dict(
        examples=[
            "Three different groups of four values add up to 0: [-2, -1, 1, 2], [-2, 0, 0, 2] and [-1, 0, 0, 1].",
            "Many index choices give 2 + 2 + 2 + 2, but the group is listed once: [[2, 2, 2, 2]].",
        ],
        edge=[
            "Sort, then skip equal neighbours at every level so no group appears twice.",
        ],
    ),
    "degree-of-array": dict(
        examples=[
            "1 and 2 both appear twice (degree 2). The 2s are next to each other, so [2, 2] is the shortest: 2.",
            "2 appears 3 times, first at index 1 and last at index 6, so the shortest subarray covering them is 6 long.",
        ],
        edge=[
            "For each value, track its count, first index and last index.",
        ],
    ),
    "flood-fill": dict(
        examples=[
            "Starting from the centre, every 1 connected up, down, left or right turns into 2. The bottom-right 1 only touches diagonally, so it stays: [[2, 2, 2], [2, 2, 0], [2, 0, 1]].",
            "The new colour is the same as the old one, so nothing changes.",
        ],
        edge=[
            "Check that case first; otherwise a fill can loop forever.",
        ],
    ),
    "power-of-two": dict(
        examples=[
            "1 = 2^0: true.",
            "16 = 2^4: true.",
        ],
        edge=[
            "0 and negative numbers are never powers of two, and 6 isn't either.",
        ],
    ),
    "super-ugly-number": dict(
        examples=[
            "Using only the primes 2, 7, 13 and 19, the numbers in order are 1, 2, 4, 7, 8, 13, 14, 16, 19, 26, 28, 32. The 12th is 32.",
            "The first one is always 1.",
        ],
        edge=[
            "Use one pointer per prime, and move every pointer that produced the same value so nothing is repeated.",
        ],
    ),
    "jump-game-ii": dict(
        examples=[
            "Jump 1 step to index 1 (value 3), then 3 steps to the end: 2 jumps.",
            "Same route: index 0 -> 1 -> 4, skipping the 0: 2 jumps.",
        ],
        edge=[
            "An array of one element needs 0 jumps.",
            "Think in levels: each jump extends how far you can reach; count the levels.",
        ],
    ),
    "peak-in-mountain": dict(
        examples=[
            "The values rise to 1 at index 1, then fall: 1.",
            "2 at index 1 is the top: 1.",
        ],
        edge=[
            "If the middle is smaller than its right neighbour, the peak is to the right; otherwise it's here or to the left.",
        ],
    ),
    "preorder-traversal": dict(
        examples=[
            "Visit 1, then its (empty) left side, then its right child 2, and 2's left child 3: [1, 2, 3].",
            "An empty tree gives [].",
        ],
        edge=[
            "Iteratively: pop a node, record it, then push its right child before its left.",
        ],
    ),
    "postorder-traversal": dict(
        examples=[
            "Children before parents: 3 first, then 2, then the root 1: [3, 2, 1].",
            "An empty tree gives [].",
        ],
        edge=[
            "The root is always last.",
        ],
    ),
    "sort-by-frequency-asc": dict(
        examples=[
            "3 appears once, 1 twice and 2 three times: [3, 1, 1, 2, 2, 2].",
            "1 appears once. 2 and 3 both appear twice, so the bigger value goes first: [1, 3, 3, 2, 2].",
        ],
        edge=[
            "Equal counts go in decreasing order of value.",
        ],
    ),
    "minimum-average-difference": dict(
        examples=[
            "At index 3 the first four values average 19 / 4 = 4 (rounded down) and the last two average 8 / 2 = 4: a difference of 0, the smallest: 3.",
            "One element: the right side is empty (average 0), so the only index is 0.",
        ],
        edge=[
            "At the last index the right side is empty; treat its average as 0, not a division by zero.",
            "Sums can be large, so use a long.",
        ],
    ),
    "merge-sorted-arrays": dict(
        examples=[
            "Take the smaller front value each time: [1, 2, 2, 3, 5, 6].",
            "b is empty, so the answer is a: [1].",
        ],
        edge=[
            "When one array runs out, copy the rest of the other.",
        ],
    ),
    "min-cost-stairs": dict(
        examples=[
            "Start on stair 1 (cost 15) and jump two stairs, straight past the top: 15.",
            "Step only on the cheap stairs at indices 0, 2, 4, 6, 7 and 9, never on a 100: 6.",
        ],
        edge=[
            "The top is past the last stair, so you can finish from either of the last two.",
        ],
    ),
    "add-digits": dict(
        examples=[
            "3 + 8 = 11, then 1 + 1 = 2.",
            "0 is already one digit: 0.",
        ],
        edge=[
            "Shortcut: for n > 0 the answer is 1 + (n - 1) % 9.",
        ],
    ),
    "fruit-into-baskets": dict(
        examples=[
            "Only two types (1 and 2), so pick all three: 3.",
            "Start at the second tree: [1, 2, 2] uses two types: 3.",
        ],
        edge=[
            "This is the longest stretch with at most two different values.",
        ],
    ),
    "sort-characters-by-frequency": dict(
        examples=[
            "e appears twice, r and t once (r before t): \"eert\".",
            "a and c both appear three times, so a goes first: \"aaaccc\".",
        ],
        edge=[
            "Upper and lower case are different characters.",
        ],
    ),
    "is-subsequence": dict(
        examples=[
            "Walk through \"ahbgdc\" and pick out a, then b, then c, in order: true.",
            "There is no x in \"ahbgdc\": false.",
        ],
        edge=[
            "An empty s is a subsequence of anything.",
        ],
    ),
    "remove-nodes-greater-right": dict(
        examples=[
            "5 and 2 have 13 further right, and 3 has 8, so they go. 13 and 8 have nothing bigger after them: [13, 8].",
            "Equal values aren't strictly greater, so nothing is removed: [1, 1, 1, 1].",
        ],
        edge=[
            "The last node always stays.",
        ],
    ),
    "shortest-path-binary-matrix": dict(
        examples=[
            "Step diagonally from the top-left to the bottom-right: 2 cells.",
            "Go (0,0) -> (0,1), then diagonally to (1,2), then down to (2,2): 4 cells. The 1s block anything shorter.",
        ],
        edge=[
            "If the start or the end is 1, the answer is -1.",
            "A 1 x 1 grid holding 0 is a path of 1 cell.",
        ],
    ),
    "double-a-number": dict(
        examples=[
            "189 x 2 = 378: [3, 7, 8].",
            "999 x 2 = 1998, which needs a new digit in front: [1, 9, 9, 8].",
        ],
        edge=[
            "A digit gets a carry from the next one exactly when that next digit is 5 or more, so one pass from the front works.",
        ],
    ),
    "count-square-submatrices": dict(
        examples=[
            "There are 10 squares of size 1, 4 of size 2 and 1 of size 3: 15.",
            "Six single 1s, plus one 2 x 2 square in the bottom-left: 7.",
        ],
        edge=[
            "The DP value at each cell is the size of the largest square ending there, which is also how many squares end there.",
        ],
    ),
    "lucky-numbers-matrix": dict(
        examples=[
            "The row minimums are 3, 9 and 15, and the column maximums 15, 16 and 17. Only 15 is in both: [15].",
            "The row minimums are 1, 3 and 12, and the column maximums 15, 16, 17 and 12. Only 12 is in both: [12].",
        ],
        edge=[
            "There can be no lucky number at all.",
        ],
    ),
    "coin-change-ii": dict(
        examples=[
            "5, 2 + 2 + 1, 2 + 1 + 1 + 1 and 1 + 1 + 1 + 1 + 1: 4 ways.",
            "Only 2s can't make an odd amount: 0.",
        ],
        edge=[
            "Order doesn't matter: loop over coins on the outside and amounts on the inside so each combination is counted once.",
            "An amount of 0 has exactly one way: use no coins.",
        ],
    ),
    "lcs": dict(
        examples=[
            "\"ace\" appears in order inside \"abcde\": 3.",
            "Identical strings share all 3 characters: 3.",
        ],
        edge=[
            "Strings with no letter in common give 0.",
        ],
    ),
    "diagonal-traverse": dict(
        examples=[
            "Diagonal by diagonal, changing direction each time: 1; then 2, 4 going down-left; then 7, 5, 3 going up-right; then 6, 8; then 9. In full: 1, 2, 4, 7, 5, 3, 6, 8, 9.",
            "1, then 2 and 3 on the next diagonal, then 4: [1, 2, 3, 4].",
        ],
        edge=[
            "Cells on one diagonal share the same row + column; reverse every other diagonal.",
        ],
    ),
    "happy-number": dict(
        examples=[
            "19 -> 1 + 81 = 82 -> 64 + 4 = 68 -> 36 + 64 = 100 -> 1: true.",
            "2 -> 4 -> 16 -> 37 -> 58 -> 89 -> 145 -> 42 -> 20 -> 4, a loop that never reaches 1: false.",
        ],
        edge=[
            "Detect the loop with a set of seen numbers, or with slow and fast pointers.",
        ],
    ),
    "range-sum-query": dict(
        examples=[
            "-2 + 0 + 3 = 1; 3 - 5 + 2 - 1 = -1; the whole array sums to -3: [1, -1, -3].",
            "One element, one query: [5].",
        ],
        edge=[
            "With prefix sums, each range is prefix[r + 1] - prefix[l].",
        ],
    ),
    "maximum-twin-sum": dict(
        examples=[
            "The twins are 5 + 1 = 6 and 4 + 2 = 6: 6.",
            "4 + 3 = 7 and 2 + 2 = 4: 7.",
        ],
        edge=[
            "Reverse the second half, then walk both halves together.",
        ],
    ),
    "remove-k-digits": dict(
        examples=[
            "Drop the 4, the 3 and one 2, each a digit bigger than the one after it: \"1219\".",
            "Drop the leading 1 to get \"0200\", then remove the leading zero: \"200\".",
        ],
        edge=[
            "Removing every digit leaves \"0\": \"10\" with k = 2.",
            "If the digits only go up, remove from the end: \"12345\" with k = 2 gives \"123\".",
        ],
    ),
    # ---- batch 11: daily questions for 31 Jan - 30 Mar 2028 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "long-pressed-name": dict(
        examples=[
            "\"aaleex\" is \"alex\" with the a and the e held down a little longer: true.",
            "\"saeed\" needs two e's in a row, but \"ssaaedd\" has only one e: false.",
        ],
        edge=[
            "An extra character must repeat the one before it: \"alexd\" for \"alex\" is false.",
        ],
    ),
    "m-coloring": dict(
        examples=[
            "0, 1 and 2 form a triangle, so they need 3 different colours. Vertex 3 touches 0 and 2, so it can share 1's colour: 3 colours are enough, true.",
            "A triangle needs 3 colours, so 2 aren't enough: false.",
        ],
        edge=[
            "With no edges, one colour is enough.",
            "Colour vertices one by one and only check neighbours that already have a colour; undo and try the next colour on a clash.",
        ],
    ),
    "insert-into-bst": dict(
        examples=[
            "5 is bigger than 4, so go right to 7; smaller than 7, so it becomes 7's left child: [4, 2, 7, 1, 3, 5].",
            "25 goes left of 40, right of 20 and left of 30, becoming 30's left child.",
        ],
        edge=[
            "Inserting into an empty tree makes the value the root.",
        ],
    ),
    "path-sum": dict(
        examples=[
            "5 -> 4 -> 11 -> 2 adds up to 22: true.",
            "The two root-to-leaf paths add up to 3 and 4, never 5: false.",
        ],
        edge=[
            "The path must end at a leaf: in [1, 2] with target 1, the root alone doesn't count, so the answer is false.",
        ],
    ),
    "divide-two-integers": dict(
        examples=[
            "10 / 3 = 3.33..., and dropping the fraction gives 3.",
            "7 / -3 = -2.33..., and truncating toward zero gives -2 (not -3).",
        ],
        edge=[
            "-2^31 / -1 overflows the int range, so return 2147483647.",
            "Subtract the largest doubled-up divisor that fits each time, instead of subtracting one divisor at a time.",
        ],
    ),
    "sort-stack-recursive": dict(
        examples=[
            "Sorted with the smallest at the bottom: [2, 3, 11, 32, 41].",
            "Reversed into order: [1, 2, 3].",
        ],
        edge=[
            "Pop the top, sort the rest, then insert the popped value into its place, all with recursion.",
        ],
    ),
    "binary-list-to-integer": dict(
        examples=[
            "1, 0, 1 is binary 101, which is 4 + 0 + 1 = 5.",
            "A single 0 bit is 0.",
        ],
        edge=[
            "Double the total and add each bit as you walk the list.",
        ],
    ),
    "course-schedule-ii": dict(
        examples=[
            "Course 1 needs course 0 first: [0, 1].",
            "Take 0 first, which frees 1 and 2 (take the smaller one first), and 3 needs both of them: [0, 1, 2, 3].",
        ],
        edge=[
            "If the prerequisites form a loop, no order exists: return an empty array.",
        ],
    ),
    "tribonacci": dict(
        examples=[
            "T3 = 0 + 1 + 1 = 2, and T4 = 1 + 1 + 2 = 4.",
            "Keep adding the last three values; T25 is 1389537.",
        ],
        edge=[
            "T0 = 0, T1 = 1 and T2 = 1 are given.",
        ],
    ),
    "unique-paths-ii": dict(
        examples=[
            "The obstacle in the middle leaves two routes: along the top and down the right side, or down the left side and along the bottom: 2.",
            "The obstacle blocks the right-hand cell, so the only route is down, then right: 1.",
        ],
        edge=[
            "An obstacle on the start (or end) cell means 0 paths.",
        ],
    ),
    "edit-distance": dict(
        examples=[
            "Replace h with r (\"rorse\"), delete the r (\"rose\"), delete the e (\"ros\"): 3 edits.",
            "Turning \"intention\" into \"execution\" takes 5 edits; no shorter sequence exists.",
        ],
        edge=[
            "Turning \"\" into a word takes one insertion per letter: \"\" to \"abc\" is 3.",
        ],
    ),
    "lower-bound": dict(
        examples=[
            "The first value at least 2 is the 2 at index 1.",
            "9 isn't in the array; the first value at least 9 is 15, at index 3.",
        ],
        edge=[
            "If every value is smaller than x, the answer is the length.",
        ],
    ),
    "combinations": dict(
        examples=[
            "All pairs from 1 to 4 in order: [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4].",
            "One number, choose one: [[1]].",
        ],
        edge=[
            "There are C(n, k) combinations; start each choice after the last one picked.",
        ],
    ),
    "permutation-in-string": dict(
        examples=[
            "\"ba\" appears in \"eidbaooo\", and it is a rearrangement of \"ab\": true.",
            "No two neighbouring letters of \"eidboaoo\" are exactly one a and one b: false.",
        ],
        edge=[
            "If s1 is longer than s2, the answer is false.",
            "Slide a window of s1's length and compare letter counts.",
        ],
    ),
    "zigzag-level-order": dict(
        examples=[
            "Level 1 left to right (3), level 2 right to left (20, 9), level 3 left to right (15, 7).",
            "A single node: [[1]].",
        ],
        edge=[
            "Do a normal level-by-level traversal and reverse every other level.",
        ],
    ),
    "frog-jump-k": dict(
        examples=[
            "Jump from 10 to 30 (cost 20), then three stairs to 20 (cost 10): 30.",
            "With k = 1 every stair is visited: 10 + 10 = 20.",
        ],
        edge=[
            "Each stair takes the cheapest of the k stairs before it plus the height difference.",
        ],
    ),
    "baseball-game": dict(
        examples=[
            "5; 2; C removes the 2; D doubles the 5 to 10; + adds 5 + 10 = 15. The scores 5, 10, 15 sum to 30.",
            "The scores end as 5, -2, -4, 9, 5, 14 (C removed the 4, D doubled -2, each + added the previous two), which sum to 27.",
        ],
        edge=[
            "A stack keeps the scores; C pops, D and + look at the top values.",
        ],
    ),
    "range-sum-2d": dict(
        examples=[
            "Rows 2-4, columns 1-3: (2 + 0 + 1) + (1 + 0 + 1) + (0 + 3 + 0) = 8. The next rectangle sums to 6 + 3 + 2 + 0 = 11, and the last to 6 + 6 = 12: [8, 11, 12].",
            "One cell: [7].",
        ],
        edge=[
            "With 2D prefix sums each rectangle takes four lookups: whole minus top minus left plus the corner counted twice.",
        ],
    ),
    "count-good-nodes": dict(
        examples=[
            "The root 3, the lower 3 (path 3 -> 1 -> 3 has nothing bigger than 3), 4 and 5 are good. The two 1s each have a 3 above them: 4.",
            "3, the second 3 and 4 are good; 2 has a 3 above it: 3.",
        ],
        edge=[
            "The root is always good.",
            "Equal values don't spoil it; only something strictly bigger above does.",
        ],
    ),
    "repeating-and-missing": dict(
        examples=[
            "3 appears twice and 2 never: [3, 2].",
            "2 appears twice and 3 never: [2, 3].",
        ],
        edge=[
            "The sum and the sum of squares of 1..n give two equations for the two unknowns.",
        ],
    ),
    "min-ops-reduce-x": dict(
        examples=[
            "Remove 3 and then 2 from the right: 5 - 3 - 2 = 0 in 2 operations.",
            "Every number is bigger than 4, so x can never reach exactly 0: -1.",
        ],
        edge=[
            "Turn it around: find the longest middle stretch that sums to total - x, and remove everything else.",
        ],
    ),
    "max-balloons": dict(
        examples=[
            "There is one b, a and n, and two l's and o's: exactly 1 \"balloon\".",
            "Two b's, a's and n's and four l's and o's: 2.",
        ],
        edge=[
            "l and o are needed twice per balloon, so divide their counts by 2.",
        ],
    ),
    "shortest-path-unweighted": dict(
        examples=[
            "From 0: 1 and 3 are one step away, 2 and 4 two steps, 5 and 6 three, 7 and 8 four: [0, 1, 2, 1, 2, 3, 3, 4, 4].",
            "From 1, only 0 is reachable (1 step); 2 and 3 aren't connected: [1, 0, -1, -1].",
        ],
        edge=[
            "When every edge has length 1, breadth-first search finds the shortest distances.",
        ],
    ),
    "print-1-to-n": dict(
        examples=[
            "oneToN(5) asks for oneToN(4) = [1, 2, 3, 4] and appends 5: [1, 2, 3, 4, 5].",
            "oneToN(1) appends 1 to the empty list from oneToN(0): [1].",
        ],
        edge=[
            "Build the list for n - 1 first, then append n; the base case is n = 0 (or 1).",
        ],
    ),
    "reverse-integer": dict(
        examples=[
            "The digits of 123 reversed: 321.",
            "Keep the sign: -321.",
        ],
        edge=[
            "If the reversed number doesn't fit in an int, return 0: 1534236469 gives 0.",
            "Trailing zeros disappear: 120 gives 21.",
        ],
    ),
    "right-side-view": dict(
        examples=[
            "The last node on each level, top to bottom: 1, then 3, then 4.",
            "1, then its only child 3: [1, 3].",
        ],
        edge=[
            "A left node can be visible when its level has nothing further right.",
        ],
    ),
    "rotting-oranges": dict(
        examples=[
            "The rot spreads one step a minute from the top-left; the last fresh orange, in the bottom-right, turns at minute 4.",
            "The orange in the bottom-left corner touches no other orange, so it never rots: -1.",
        ],
        edge=[
            "If there are no fresh oranges at the start, the answer is 0.",
            "Start the search from every rotten orange at once and count the rounds.",
        ],
    ),
    "gas-station": dict(
        examples=[
            "Starting at station 3 the tank goes 3, 6, 4, 2, 0, never below zero, so the trip works: 3.",
            "There is 9 gas in total but the trip costs 10, so no start works: -1.",
        ],
        edge=[
            "If total gas is at least total cost, an answer exists; restart the candidate after any point where the tank goes negative.",
        ],
    ),
    "plus-one": dict(
        examples=[
            "123 + 1 = 124: [1, 2, 4].",
            "4321 + 1 = 4322: [4, 3, 2, 2].",
        ],
        edge=[
            "All 9s grow by a digit: [9, 9] becomes [1, 0, 0].",
        ],
    ),
    "diagonal-sum": dict(
        examples=[
            "Main diagonal 1 + 5 + 9 and the other diagonal 3 + 7 (the centre 5 counted once): 25.",
            "Each diagonal has four 1s and they don't share a cell: 8.",
        ],
        edge=[
            "For odd sizes, subtract the centre once, since both diagonals pass through it.",
        ],
    ),
    "bfs-traversal": dict(
        examples=[
            "0 first, then its neighbours 1 and 2, then 1's new neighbour 3 and 2's new neighbour 4: [0, 1, 2, 3, 4].",
            "0, then all three of its neighbours in order: [0, 1, 2, 3].",
        ],
        edge=[
            "Mark a vertex as visited when you add it to the queue, not when you take it out.",
        ],
    ),
    "k-smallest-pairs": dict(
        examples=[
            "The three smallest sums all use 1: 1 + 2 = 3, 1 + 4 = 5, 1 + 6 = 7. The next would be 7 + 2 = 9.",
            "The two pairs [1, 1] (one for each 1 in nums1) both sum to 2.",
        ],
        edge=[
            "A min-heap of (sum, i, j) explores pairs in order without building all of them.",
        ],
    ),
    "unbounded-knapsack": dict(
        examples=[
            "Weights 5 + 3 = 8 give 70 + 40 = 110. Other mixes, like 4 + 4 (100) or eight 1s (80), give less.",
            "One hundred 1-weight items give 100, more than two 50-weight items (60).",
        ],
        edge=[
            "Items can repeat, so loop the capacity upwards for each item.",
        ],
    ),
    "next-greater-element-i": dict(
        examples=[
            "In nums2, nothing after 4 is bigger (-1), 3 comes after 1 (3), and nothing bigger follows 2 (-1): [-1, 3, -1].",
            "3 follows 2; nothing bigger follows 4: [3, -1].",
        ],
        edge=[
            "A decreasing stack over nums2 finds every value's next greater one in one pass.",
        ],
    ),
    "rearrange-by-sign": dict(
        examples=[
            "Positives in order (3, 1, 2) go to even positions and negatives (-2, -5, -4) to odd positions: [3, -2, 1, -5, 2, -4].",
            "Start with the positive: [1, -1].",
        ],
        edge=[
            "Keep the original order inside each sign group.",
        ],
    ),
    "intersection-of-arrays-ii": dict(
        examples=[
            "2 appears twice in both: [2, 2].",
            "4 and 9 appear once in nums1 and at least once in nums2, so each is listed once: [4, 9].",
        ],
        edge=[
            "Each value appears as many times as the smaller count of the two arrays.",
        ],
    ),
    "reorder-log-files": dict(
        examples=[
            "Letter-logs go first, sorted by their words: \"art can\", \"art zero\", \"own kit dig\". Digit-logs follow in their original order: [\"let1 art can\", \"let3 art zero\", \"let2 own kit dig\", \"dig1 8 1 5 1\", \"dig2 3 6\"].",
        ],
        edge=[
            "If two letter-logs have the same words, the identifier breaks the tie.",
            "Digit-logs are never reordered.",
        ],
    ),
    "unique-paths-iii": dict(
        examples=[
            "There are 11 open cells including the start and the end. Only 2 walks from start to end step on every one of them exactly once.",
            "Without the obstacle there are 12 open cells, and 4 walks cover all of them exactly once.",
        ],
        edge=[
            "A walk only counts if it reaches the end with no open cell left unvisited.",
        ],
    ),
    "two-sum-sorted": dict(
        examples=[
            "2 + 7 = 9, at positions 1 and 2 (1-indexed): [1, 2].",
            "2 + 4 = 6, at positions 1 and 3: [1, 3].",
        ],
        edge=[
            "Answers are 1-indexed.",
            "Sum too small: move the left pointer right; too big: move the right pointer left.",
        ],
    ),
    "shifting-letters": dict(
        examples=[
            "The first letter is shifted by 3 + 5 + 9 = 17 (a -> r), the second by 5 + 9 = 14 (b -> p), the third by 9 (c -> l): \"rpl\".",
            "The shifts per letter are 6, 5 and 3: \"gfd\".",
        ],
        edge=[
            "Shifts wrap around: z + 1 is a. Sum from the right and take everything mod 26.",
        ],
    ),
    "find-the-winner": dict(
        examples=[
            "Counting 2 each time removes friends 2, 4, 1 and 5, leaving 3.",
            "Counting 5 each time leaves friend 1 at the end: 1.",
        ],
        edge=[
            "This is the Josephus problem: winner(n) = (winner(n - 1) + k) % n, counting from 0.",
        ],
    ),
    "number-of-islands": dict(
        examples=[
            "All the land is joined into one piece: 1.",
            "A block in the top-left, a single cell in the middle and a pair in the bottom-right: 3.",
        ],
        edge=[
            "Diagonal touching doesn't connect islands.",
        ],
    ),
    "non-overlapping-intervals": dict(
        examples=[
            "[1, 3] overlaps both [1, 2] and [2, 3]; removing it leaves no overlaps: 1.",
            "Three copies of [1, 2]: keep one and remove 2.",
        ],
        edge=[
            "Touching intervals like [1, 2] and [2, 3] are fine.",
            "Sort by end and keep each interval that starts after the last kept one ends.",
        ],
    ),
    "max-consecutive-ones": dict(
        examples=[
            "The longest run of 1s is the last three: 3.",
            "The longest run is the two 1s in the middle: 2.",
        ],
        edge=[
            "No 1s at all gives 0.",
        ],
    ),
    "list-length": dict(
        examples=[
            "Count the nodes: 4.",
            "An empty list has 0 nodes.",
        ],
        edge=[
            "Walk until the pointer is null, counting as you go.",
        ],
    ),
    "ransom-note": dict(
        examples=[
            "The magazine has no a: false.",
            "The note needs two a's but the magazine has one: false.",
        ],
        edge=[
            "Each magazine letter can be used once: \"aa\" from \"aab\" is true.",
        ],
    ),
    "combination-sum-ii": dict(
        examples=[
            "Each number used at most once: 1 + 1 + 6, 1 + 2 + 5, 1 + 7 and 2 + 6 make 8.",
            "1 + 2 + 2 and 5 make 5. The three 2s don't create repeated combinations.",
        ],
        edge=[
            "Sort first and skip equal values at the same step, so the same combination isn't listed twice.",
        ],
    ),
    "partition-k-equal-subsets": dict(
        examples=[
            "The total is 20, so each of 4 groups needs 5: (5), (1, 4), (2, 3), (2, 3): true.",
            "The total 10 can't be split into 3 equal whole parts: false.",
        ],
        edge=[
            "If the total isn't divisible by k, or any number is bigger than total / k, it's impossible.",
        ],
    ),
    "ones-minus-zeros": dict(
        examples=[
            "Rows have 2, 2, 1 ones and columns 1, 1, 3 ones. For a 3 x 3 grid each cell is 2 x (row ones + column ones) - 6, giving [[0, 0, 4], [0, 0, 4], [-2, -2, 2]].",
            "Every row has 3 ones and every column 2, with no zeros: 3 + 2 = 5 everywhere.",
        ],
        edge=[
            "Count ones per row and column once; zeros are the length minus the ones.",
        ],
    ),
    "search-insert": dict(
        examples=[
            "5 is at index 2.",
            "2 isn't there; it would go between 1 and 3, at index 1.",
        ],
        edge=[
            "A target bigger than everything goes at the end: [1, 3] with 7 gives 2.",
        ],
    ),
    "01-matrix": dict(
        examples=[
            "The centre 1 is next to a 0, so its distance is 1; everything else is already 0.",
            "The bottom-middle 1 is two steps from the nearest 0; the other 1s are one step away: [[0, 0, 0], [0, 1, 0], [1, 2, 1]].",
        ],
        edge=[
            "Start one breadth-first search from all the 0s at once.",
        ],
    ),
    "longest-substring-at-most-k-distinct": dict(
        examples=[
            "\"ece\" has two different letters and is 3 long: 3.",
            "\"aa\" has one letter: 2.",
        ],
        edge=[
            "k = 0 allows nothing: 0.",
        ],
    ),
    "wildcard-matching": dict(
        examples=[
            "\"a\" matches only one character, but s has two: false.",
            "* matches any sequence, including \"aa\": true.",
        ],
        edge=[
            "? needs exactly one character: \"?a\" doesn't match \"cb\".",
            "* can match nothing or several characters: \"*a*b\" matches \"adceb\".",
        ],
    ),
    # ---- batch 12: daily questions for 31 Mar - 29 May 2028 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "max-vowels-substring": dict(
        examples=[
            "\"iii\" is a window of 3 letters that are all vowels: 3.",
            "Every letter is a vowel, so any window of 2 holds 2.",
        ],
        edge=[
            "Slide the window: add 1 when a vowel comes in and subtract 1 when one leaves.",
        ],
    ),
    "halve-array-sum": dict(
        examples=[
            "The sum is 33, so you need to remove at least 16.5. Halve the largest each time: 19 -> 9.5, then 9.5 -> 4.75, then 8 -> 4. That removes 18.25: 3 operations.",
            "The sum is 31, so remove at least 15.5: 20 -> 10, 10 -> 5, 8 -> 4 removes 19: 3 operations.",
        ],
        edge=[
            "Numbers can become fractions, so use doubles. Always halve the current largest (a max-heap).",
        ],
    ),
    "validate-stack-sequences": dict(
        examples=[
            "Push 1-4, pop 4, push 5, pop 5, then pop 3, 2, 1. Everything matches: true.",
            "After popping 4, 3 and 5, the stack holds 1 and 2 with 2 on top, but 1 must come out next: false.",
        ],
        edge=[
            "Simulate it: push each value, then pop while the top matches the next value to pop.",
        ],
    ),
    "min-flips-or": dict(
        examples=[
            "a = 010, b = 110, c = 101. Bit 0: c needs 1 and both are 0, so flip one (1). Bit 1: c needs 0 but both are 1, so flip both (2). Bit 2 already works. 3 flips.",
            "a = 100, b = 010, c = 111. Only bit 0 is wrong (both 0), so flip one: 1.",
        ],
        edge=[
            "A 0 in c needs every 1 in a and b flipped; a 1 in c needs at most one flip.",
        ],
    ),
    "decode-xored-array": dict(
        examples=[
            "Start from 1: 1 ^ 1 = 0, 0 ^ 2 = 2, 2 ^ 3 = 1. So [1, 0, 2, 1].",
            "Start from 4: 4 ^ 6 = 2, 2 ^ 2 = 0, 0 ^ 7 = 7, 7 ^ 3 = 4. So [4, 2, 0, 7, 4].",
        ],
        edge=[
            "XOR undoes itself: if e = a ^ b, then b = a ^ e.",
        ],
    ),
    "binary-strings-no-consecutive-ones": dict(
        examples=[
            "Of the 8 strings of length 3, 011, 110 and 111 have two 1s side by side. The other five, in order: 000, 001, 010, 100, 101.",
            "Both single digits are fine: [\"0\", \"1\"].",
        ],
        edge=[
            "Add \"0\" always and \"1\" only after a \"0\" (or at the start); trying \"0\" first keeps the order sorted.",
        ],
    ),
    "reverse-linked-list": dict(
        examples=[
            "Point every arrow the other way: 5 becomes the head: [5, 4, 3, 2, 1].",
            "[2, 1].",
        ],
        edge=[
            "An empty list stays empty.",
            "Save next before turning curr.next back to prev, or you lose the rest of the list.",
        ],
    ),
    "decode-ways": dict(
        examples=[
            "\"12\" is 1, 2 (AB) or 12 (L): 2.",
            "\"226\" is 2, 2, 6 (BBF), 22, 6 (VF) or 2, 26 (BZ): 3.",
        ],
        edge=[
            "A 0 can't stand alone: \"06\" has 0 ways, while \"10\" has 1 (J).",
        ],
    ),
    "excel-column-number": dict(
        examples=[
            "A is the first column: 1.",
            "AB is 1 x 26 + 2 = 28.",
        ],
        edge=[
            "It is base 26 with digits 1 to 26: ZY is 26 x 26 + 25 = 701.",
        ],
    ),
    "sort-array-by-parity": dict(
        examples=[
            "Evens first (2, 4), then odds (3, 1), each in original order: [2, 4, 3, 1].",
            "0 is even: [0].",
        ],
        edge=[
            "0 counts as even.",
        ],
    ),
    "make-string-great": dict(
        examples=[
            "\"eE\" is the same letter in two cases, so it goes: \"leetcode\".",
            "Remove \"bB\", then \"aA\" comes together and goes, then \"cC\": \"\".",
        ],
        edge=[
            "A stack handles chains: pop when the top is the same letter in the other case.",
        ],
    ),
    "print-n-to-1": dict(
        examples=[
            "Put 5 first, then the result for 4 ([4, 3, 2, 1]): [5, 4, 3, 2, 1].",
            "n = 1 gives [1].",
        ],
        edge=[
            "Stop at n = 0 with an empty list.",
        ],
    ),
    "single-threaded-cpu": dict(
        examples=[
            "Task 0 starts at time 1 and ends at 3. Tasks 1 and 2 are waiting; task 2 is shorter, so it runs (until 5). Then task 3 (1 unit) beats task 1 (4 units): [0, 2, 3, 1].",
            "All tasks arrive together, so they run shortest first: 4 (2), 3 (4), 2 (5), 0 (10), 1 (12).",
        ],
        edge=[
            "If the CPU is idle and nothing has arrived, jump the clock to the next arrival.",
            "Equal lengths go by smaller index.",
        ],
    ),
    "minimum-absolute-difference": dict(
        examples=[
            "Sorted: 1, 2, 3, 4, and every neighbour pair differs by 1: [[1, 2], [2, 3], [3, 4]].",
            "The smallest gap is 2, between 1 and 3: [[1, 3]].",
        ],
        edge=[
            "After sorting, only neighbours can be closest.",
        ],
    ),
    "invert-tree": dict(
        examples=[
            "Swap the children at every node, so the tree becomes its mirror image: [4, 7, 2, 9, 6, 3, 1].",
            "Swap 1 and 3: [2, 3, 1].",
        ],
        edge=[
            "An empty tree stays empty.",
        ],
    ),
    "number-of-provinces": dict(
        examples=[
            "Cities 0 and 1 are connected; city 2 is on its own: 2.",
            "No city is connected to another: 3.",
        ],
        edge=[
            "Connections are indirect too: if A-B and B-C, then A, B and C are one province.",
        ],
    ),
    "count-negatives": dict(
        examples=[
            "The rows have 1, 1, 2 and 4 negatives: 8.",
            "No value is negative (0 isn't): 0.",
        ],
        edge=[
            "Rows and columns are sorted, so walk a staircase from the bottom-left in O(rows + columns).",
        ],
    ),
    "longest-valid-parentheses": dict(
        examples=[
            "The longest balanced part is \"()\": 2.",
            "\"()()\" in the middle is balanced: 4.",
        ],
        edge=[
            "A stack of indices with a base marker gives each balanced stretch's length.",
        ],
    ),
    "crawler-log-folder": dict(
        examples=[
            "Down into d1 and d2, up one, down into d21, stay put: 2 levels deep, so 2 steps back.",
            "d1, d2, stay, d3, up, d31: 3 levels deep, so 3 steps.",
        ],
        edge=[
            "\"../\" at the main folder does nothing.",
        ],
    ),
    "max-k-sum-pairs": dict(
        examples=[
            "1 + 4 and 2 + 3 both make 5: 2 operations.",
            "Two 3s make 6 once; the third 3 has no partner left: 1.",
        ],
        edge=[
            "Each number can be used in only one pair.",
        ],
    ),
    "elimination-game": dict(
        examples=[
            "1-9: removing from the left leaves 2, 4, 6, 8; from the right leaves 2, 6; from the left leaves 6.",
            "Just 1: 1.",
        ],
        edge=[
            "Track only the first remaining number, the step and the count; the first number moves when going left to right or when the count is odd.",
        ],
    ),
    "reduce-array-half": dict(
        examples=[
            "The array has 10 numbers, so remove at least 5. Removing all 3s (4 copies) and all 5s (3 copies) removes 7 with 2 values chosen.",
            "Removing the 7s removes everything: 1.",
        ],
        edge=[
            "Remove the most frequent values first.",
        ],
    ),
    "xor-queries": dict(
        examples=[
            "1 ^ 3 = 2, 3 ^ 4 = 7, 1 ^ 3 ^ 4 ^ 8 = 14, and 8 alone: [2, 7, 14, 8].",
            "2 ^ 10 = 8; 8 ^ 2 ^ 10 = 0; 4 alone; 4 ^ 8 ^ 2 ^ 10 = 4: [8, 0, 4, 4].",
        ],
        edge=[
            "With prefix XORs, each query is prefix[r + 1] ^ prefix[l].",
        ],
    ),
    "car-fleet": dict(
        examples=[
            "Sorted by position, the cars need 1, 1, 7, 3 and 12 hours to arrive. The cars at 10 and 8 meet and arrive together; the car at 3 catches the car at 5; the car at 0 is alone: 3 fleets.",
            "A single car is a fleet on its own: 1.",
        ],
        edge=[
            "A car that would arrive sooner than the car ahead joins that car's fleet.",
        ],
    ),
    "max-product-k-increments": dict(
        examples=[
            "Give all 5 increments to the 0: 5 x 4 = 20.",
            "Raise 2 to 3, then one 3 to 4: 6 x 4 x 3 x 3 = 216.",
        ],
        edge=[
            "Always increase the smallest number; that grows the product the most.",
        ],
    ),
    "trapping-rain-water": dict(
        examples=[
            "Each dip holds water up to the lower of the tallest bars on its two sides; adding up every position gives 6.",
            "Between the 4 and the 5, the bars hold 2 + 4 + 1 + 2 = 9.",
        ],
        edge=[
            "The first and last bars never hold water.",
            "Two pointers: move the side whose tallest bar so far is smaller.",
        ],
    ),
    "additive-number": dict(
        examples=[
            "1, 1, 2, 3, 5, 8: each number is the sum of the two before it: true.",
            "1, 99, 100, 199 works the same way (1 + 99 = 100, 99 + 100 = 199): true.",
        ],
        edge=[
            "Once the first two numbers are chosen, the rest is forced, so only try those.",
            "\"101\" is 1, 0, 1: true.",
        ],
    ),
    "remove-duplicate-letters": dict(
        examples=[
            "Keep one of each of a, b and c, in the smallest possible order: \"abc\".",
            "Each of a, b, c and d once. \"acdb\" is the smallest order you can get while keeping the letters' relative positions.",
        ],
        edge=[
            "Pop a bigger letter off the stack only if it appears again later.",
        ],
    ),
    "network-delay-time": dict(
        examples=[
            "From 2, nodes 1 and 3 get the signal at time 1 and node 4 (through 3) at time 2. The last arrival is at 2.",
            "Node 2 receives it at time 1: 1.",
        ],
        edge=[
            "If any node can't be reached, return -1.",
            "The answer is the largest shortest-path distance (Dijkstra).",
        ],
    ),
    "letter-tile-possibilities": dict(
        examples=[
            "A, B, AA, AB, BA, AAB, ABA and BAA: 8 different sequences.",
            "Counting every different arrangement of 1 to 6 tiles from A, A, A, B, B, C gives 188.",
        ],
        edge=[
            "Equal tiles are interchangeable: work with counts of each letter so the same sequence isn't counted twice.",
        ],
    ),
    "gifts-from-richest": dict(
        examples=[
            "100 becomes 10, 64 becomes 8, 25 becomes 5, then the 10 becomes 3. The piles 5, 8, 9, 4, 3 total 29.",
            "sqrt(1) = 1, so the piles never change: 4.",
        ],
        edge=[
            "Take the largest pile each second (a max-heap).",
        ],
    ),
    "same-tree": dict(
        examples=[
            "Same shape and same values: true.",
            "In p the 2 is a left child, in q a right child: false.",
        ],
        edge=[
            "Two empty trees are the same.",
        ],
    ),
    "sum-subarray-ranges": dict(
        examples=[
            "The ranges are 0 for each single element, 1 for [1, 2], 1 for [2, 3] and 2 for [1, 2, 3]: 4.",
            "[1, 3] has range 2, [3, 3] has 0 and [1, 3, 3] has 2: 4.",
        ],
        edge=[
            "Sum of ranges = (sum of subarray maximums) - (sum of subarray minimums).",
        ],
    ),
    "max-element": dict(
        examples=[
            "9 is the biggest: 9.",
            "With only negatives, the largest is the one closest to zero: -2.",
        ],
        edge=[
            "Start the running best at the first element, not at 0, so all-negative arrays work.",
        ],
    ),
    "partition-labels": dict(
        examples=[
            "Cut where every letter seen so far has appeared for the last time: \"ababcbaca\" (9), \"defegde\" (7), \"hijhklij\" (8).",
            "e appears at the start and near the end, so everything is one part: [10].",
        ],
        edge=[
            "Record each letter's last index, then cut when you reach the furthest last index so far.",
        ],
    ),
    "remove-adjacent-duplicates": dict(
        examples=[
            "Remove \"bb\" to get \"aaca\", then \"aa\" to get \"ca\".",
            "Remove \"xx\" to get \"azzy\", then \"zz\" to get \"ay\".",
        ],
        edge=[
            "A stack does it in one pass: pop when the next letter equals the top.",
        ],
    ),
    "check-row-col-all-numbers": dict(
        examples=[
            "Every row and every column holds 1, 2 and 3 exactly once: true.",
            "The first row is all 1s: false.",
        ],
        edge=[
            "Check columns too, not only rows.",
        ],
    ),
    "sort-matrix-diagonally": dict(
        examples=[
            "Each diagonal running down to the right is sorted on its own; the main one, 3, 2, 1, becomes 1, 2, 3: [[1, 1, 1, 1], [1, 2, 2, 2], [1, 2, 3, 3]].",
            "The same applies to every diagonal of the bigger matrix; values never leave their diagonal.",
        ],
        edge=[
            "Cells on one diagonal share the same row - column.",
        ],
    ),
    "is-prime": dict(
        examples=[
            "2 is divisible only by 1 and itself: true.",
            "1 is not prime by definition: false.",
        ],
        edge=[
            "Test divisors only up to the square root: 9 is false (3 x 3), 97 is true.",
        ],
    ),
    "odd-even-list": dict(
        examples=[
            "Nodes in positions 1, 3, 5 (values 1, 3, 5) come first, then positions 2 and 4: [1, 3, 5, 2, 4].",
            "Positions, not values: 1st, 3rd, 5th, 7th are 2, 3, 6, 7, then 1, 5, 4.",
        ],
        edge=[
            "Build an odd chain and an even chain as you go, then join them.",
        ],
    ),
    "range-bitwise-and": dict(
        examples=[
            "5 = 101, 6 = 110, 7 = 111. Only the top bit is 1 in all of them: 100, which is 4.",
            "Just 0: 0.",
        ],
        edge=[
            "The answer is the common binary prefix of left and right.",
        ],
    ),
    "strongly-connected-components": dict(
        examples=[
            "0 -> 2 -> 1 -> 0 is a loop, so 0, 1 and 2 form one component. 3 and 4 can't get back, so each is its own: 3.",
            "In a one-way chain nobody can return, so each vertex is its own component: 3.",
        ],
        edge=[
            "A single vertex with no loop back is still a component.",
        ],
    ),
    "time-to-buy-tickets": dict(
        examples=[
            "Each round everyone buys one ticket. Person 2 needs 2, so two full rounds of 3 people: 6 seconds.",
            "The first round takes 4 seconds; after that person 0 is alone and needs 4 more: 8.",
        ],
        edge=[
            "People before k buy up to tickets[k]; people after k buy up to tickets[k] - 1.",
        ],
    ),
    "hand-of-straights": dict(
        examples=[
            "The cards form [1, 2, 3], [2, 3, 4] and [6, 7, 8]: true.",
            "5 cards can't be split into groups of 4: false.",
        ],
        edge=[
            "Always start a group from the smallest card left.",
        ],
    ),
    "plates-between-candles": dict(
        examples=[
            "s[2..5] is \"|**|\": 2 plates between candles. s[5..9] is \"|***|\": 3.",
            "Only the first query has plates with a candle on each side (9 of them); the others have none: [9, 0, 0, 0, 0].",
        ],
        edge=[
            "Plates outside the outermost candles of the range don't count.",
        ],
    ),
    "duplicate-zeros": dict(
        examples=[
            "Each 0 is written twice and the array keeps its length, so the last values fall off: [1, 0, 0, 2, 3, 0, 0, 4].",
            "No zeros, no change: [1, 2, 3].",
        ],
        edge=[
            "Fill from the back so you don't overwrite values you still need.",
        ],
    ),
    "steps-to-zero": dict(
        examples=[
            "14 -> 7 -> 6 -> 3 -> 2 -> 1 -> 0: 6 steps.",
            "8 -> 4 -> 2 -> 1 -> 0: 4 steps.",
        ],
        edge=[
            "0 needs no steps.",
        ],
    ),
    "sort-the-people": dict(
        examples=[
            "Heights 180, 170, 165 from tallest: [\"Mary\", \"Emma\", \"John\"].",
            "Bob (185), Alice (155), the other Bob (150): [\"Bob\", \"Alice\", \"Bob\"].",
        ],
        edge=[
            "Names can repeat; sort by height, not by name.",
        ],
    ),
    "rotate-string": dict(
        examples=[
            "Move \"ab\" from the front to the back: \"cdeab\": true.",
            "No rotation of \"abcde\" gives \"abced\": false.",
        ],
        edge=[
            "Every rotation of s appears inside s + s, as long as the lengths match.",
        ],
    ),
    "relative-sort-array": dict(
        examples=[
            "Follow arr2's order (2, 1, 4, 3, 9, 6) with every copy, then the leftovers 7 and 19 in order: [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19].",
            "22, 28, 8, 6 in arr2's order, then 17 and 44: [22, 28, 8, 6, 17, 44].",
        ],
        edge=[
            "Values not in arr2 go at the end, smallest first.",
        ],
    ),
    "word-break-ii": dict(
        examples=[
            "\"cat sand dog\" and \"cats and dog\" both split into dictionary words.",
            "\"pine apple pen apple\", \"pine applepen apple\" and \"pineapple pen apple\": words can be reused and split in different ways.",
        ],
        edge=[
            "Remember the sentences for each start index so the same suffix isn't solved twice.",
        ],
    ),
    "counting-bits": dict(
        examples=[
            "0 = 0 (none), 1 = 1 (one), 2 = 10 (one): [0, 1, 1].",
            "3 = 11 (2), 4 = 100 (1), 5 = 101 (2): [0, 1, 1, 2, 1, 2].",
        ],
        edge=[
            "bits(i) = bits(i / 2) + (i % 2): reuse the answers already computed.",
        ],
    ),
    "gcd": dict(
        examples=[
            "The divisors of 12 and 18 in common are 1, 2, 3 and 6. The greatest is 6.",
            "17 is prime and doesn't divide 5, so the answer is 1.",
        ],
        edge=[
            "Euclid: gcd(a, b) = gcd(b, a % b), stopping when b is 0. 12, 18 -> 18, 12 -> 12, 6 -> 6, 0.",
        ],
    ),
    # ---- batch 13 (final): daily questions for 30 May - 22 Aug 2028 (core ones; the rest are in lib/problems/extraNotes.ts) ----
    "min-rotated": dict(
        examples=[
            "The array rises to 5 and drops to 1, so the minimum is 1.",
            "It rises to 7, then drops to 0: 0.",
        ],
        edge=[
            "If the array wasn't rotated, the first element is the minimum: [1, 2, 3] gives 1.",
            "Compare the middle with the right end: if it's bigger, the minimum is to its right.",
        ],
    ),
    "next-greater-element-ii": dict(
        examples=[
            "The first 1 sees 2 next. Nothing anywhere beats 2 (-1). The last 1 wraps round to 2: [2, -1, 2].",
            "Each of 1, 2, 3 is beaten by the next value; 4 is the largest (-1); the last 3 wraps round to 4: [2, 3, 4, -1, 4].",
        ],
        edge=[
            "Loop over the array twice (index % n) so values near the end can look at the start.",
        ],
    ),
    "validate-bst": dict(
        examples=[
            "1 is left of 2 and smaller, 3 is right of 2 and bigger: true.",
            "4 sits in the right subtree of 5 but is smaller than 5: false.",
        ],
        edge=[
            "Every node must respect all of its ancestors, not just its parent: 3 deep in 5's right subtree breaks [5, 4, 6, null, null, 3, 7].",
            "Equal values aren't allowed: [2, 2, 2] is false.",
        ],
    ),
    "count-pairs-less-than-target": dict(
        examples=[
            "The pairs with a sum below 2 are (-1, 1), (-1, 2) and (-1, 1) with the last 1: 3.",
            "After sorting, two pointers count 10 pairs whose sum is below -2.",
        ],
        edge=[
            "After sorting, if the smallest plus the largest is below target, every pair with the smallest counts at once.",
        ],
    ),
    "longest-subarray-sum-k": dict(
        examples=[
            "5 + 2 + 7 + 1 = 15 uses 4 elements; 10 + 5 also makes 15 but only 2: 4.",
            "The whole array sums to 4, and no part reaches 6: 0.",
        ],
        edge=[
            "Values can be negative, so use prefix sums and remember each prefix's first index.",
        ],
    ),
    "custom-sort-string": dict(
        examples=[
            "c, b, a follow order's sequence, and d (not in order) goes at the end: \"cbad\".",
            "b, c, a in order's sequence, then d: \"bcad\".",
        ],
        edge=[
            "Letters of order that aren't in s are simply skipped.",
        ],
    ),
    "number-of-enclaves": dict(
        examples=[
            "The land at (1, 0) touches the edge and can walk off. The three cells in the middle are surrounded by sea: 3.",
            "All the land connects to the top edge: 0.",
        ],
        edge=[
            "Sink everything reachable from border land first, then count what's left.",
        ],
    ),
    "smallest-range-k-lists": dict(
        examples=[
            "[20, 24] contains 24 from the first list, 20 from the second and 22 from the third, and no narrower range covers all three lists.",
            "All lists contain 1, so [1, 1] covers them all.",
        ],
        edge=[
            "Keep one pointer per list in a min-heap and track the current maximum; move the list holding the minimum.",
        ],
    ),
    "next-greater": dict(
        examples=[
            "4 -> 5, 5 -> 25, 2 -> 25, and nothing follows 25: [5, 25, 25, -1].",
            "Nothing after 13 is bigger; 7 and 6 both find 12; 12 is last: [-1, 12, 12, -1].",
        ],
        edge=[
            "Equal values don't count; it must be strictly greater.",
        ],
    ),
    "max-hourglass-sum": dict(
        examples=[
            "The hourglass in the top-left corner holds 6 + 2 + 1, then 2, then 9 + 2 + 8: 30, the best.",
            "The only hourglass is the whole grid minus 4 and 6: 1 + 2 + 3 + 5 + 7 + 8 + 9 = 35.",
        ],
        edge=[
            "An hourglass skips the middle-left and middle-right cells of its 3 x 3 block.",
        ],
    ),
    "min-arrows-balloons": dict(
        examples=[
            "An arrow at 6 bursts [1, 6] and [2, 8]; an arrow at 12 bursts [7, 12] and [10, 16]: 2.",
            "No balloons overlap, so each needs its own arrow: 4.",
        ],
        edge=[
            "Touching balloons share an arrow: [1, 2] and [2, 3] need 1.",
        ],
    ),
    "frog-jump": dict(
        examples=[
            "10 -> 20 costs 10, then jump two stairs from 20 to 10 for another 10: 20.",
            "Jump straight from the first 10 to the last 10: 0.",
        ],
        edge=[
            "Each stair takes the cheaper of coming from one or two stairs back.",
        ],
    ),
    "rat-in-maze": dict(
        examples=[
            "Two routes reach the corner: down, down, right, down, right, right (DDRDRR) and down, right, down, down, right, right (DRDDRR).",
            "The bottom-right cell is blocked, so there is no path: [].",
        ],
        edge=[
            "If the start or end is blocked, the answer is empty.",
            "Try the moves in alphabetical order (D, L, R, U) to get the paths sorted.",
        ],
    ),
    "search-in-list": dict(
        examples=[
            "3 is the third node: true.",
            "No node holds 5: false.",
        ],
        edge=[
            "An empty list never contains the key.",
        ],
    ),
    "broken-calculator": dict(
        examples=[
            "Double 2 to 4, then subtract 1: 2 operations.",
            "Subtract 1 to get 4, then double to 8: 2 operations.",
        ],
        edge=[
            "If the start is bigger than the target, only subtracting helps: 5 to 3 takes 2.",
            "Work backwards from the target: halve when even, add 1 when odd.",
        ],
    ),
    "min-add-valid-parentheses": dict(
        examples=[
            "One \")\" has no \"(\" before it, so add one: 1.",
            "Three \"(\" are never closed: 3.",
        ],
        edge=[
            "A valid string needs 0 additions.",
        ],
    ),
    "range-addition": dict(
        examples=[
            "Add 2 to indices 1-3, then 3 to indices 2-4, then -2 to indices 0-2: [-2, 0, 3, 5, 3].",
            "No updates, so the array stays all zeros: [0, 0, 0].",
        ],
        edge=[
            "Mark +inc at start and -inc after end, then one running sum applies every update.",
        ],
    ),
    "permutations-ii": dict(
        examples=[
            "The two 1s are identical, so only 3 different orders exist: [1, 1, 2], [1, 2, 1], [2, 1, 1].",
            "All values differ, so all 6 orders appear.",
        ],
        edge=[
            "Sort, then skip a value equal to the one before it when that one isn't in use.",
        ],
    ),
    "candy": dict(
        examples=[
            "The middle child has the lowest rating, so give 2, 1, 2: 5.",
            "The second child beats the first and needs 2; the third ties with the second, so 1 is enough: 4.",
        ],
        edge=[
            "Equal ratings have no rule between them.",
            "Do one pass from the left and one from the right, and give each child the larger requirement.",
        ],
    ),
    "partition-equal-subset-sum": dict(
        examples=[
            "The total is 22, so each side needs 11: {11} and {1, 5, 5}: true.",
            "The total is 11, an odd number, so it can't be split equally: false.",
        ],
        edge=[
            "This is subset sum with a target of total / 2.",
        ],
    ),
    "add-two-numbers-ii": dict(
        examples=[
            "7243 + 564 = 7807: [7, 8, 0, 7].",
            "243 + 564 = 807: [8, 0, 7].",
        ],
        edge=[
            "Digits are stored most significant first, so add from the back using stacks (or reverse the lists).",
        ],
    ),
    "ugly-number": dict(
        examples=[
            "6 = 2 x 3: true.",
            "1 counts as ugly by definition: true.",
        ],
        edge=[
            "A factor of 7 rules it out: 14 is false. 0 and negatives are false too.",
        ],
    ),
    "subarrays-xor-k": dict(
        examples=[
            "[4, 2], [4, 2, 2, 6, 4], [2, 2, 6] and [6] each XOR to 6: 4.",
            "[5] XORs to 5, and so does the whole array (5 ^ 6 ^ 7 ^ 8 ^ 9 = 5): 2.",
        ],
        edge=[
            "Count earlier prefix XORs equal to (current prefix XOR) ^ k.",
        ],
    ),
    "eval-rpn": dict(
        examples=[
            "2 1 + gives 3, then 3 3 * gives 9.",
            "13 5 / gives 2 (truncated), then 4 2 + gives 6.",
        ],
        edge=[
            "The second number popped is the left operand: \"4\", \"2\", \"-\" is 4 - 2.",
        ],
    ),
    "last-stone": dict(
        examples=[
            "8 and 7 leave 1; 4 and 2 leave 2; 2 and 1 leave 1; 1 and 1 vanish. One stone of weight 1 remains.",
            "A single stone is left as it is: 1.",
        ],
        edge=[
            "If the last two stones are equal, nothing is left: 0.",
        ],
    ),
    "search-rotated-ii": dict(
        examples=[
            "0 is in the array: true.",
            "3 isn't: false.",
        ],
        edge=[
            "When the ends and the middle are all equal, you can't tell which half is sorted; shrink both ends by one.",
        ],
    ),
    "word-break": dict(
        examples=[
            "\"leet\" + \"code\": true.",
            "\"apple\" + \"pen\" + \"apple\", reusing \"apple\": true.",
        ],
        edge=[
            "Matching a prefix isn't enough; the rest must split too. \"catsandog\" with [cats, dog, sand, and, cat] is false.",
        ],
    ),
    "permutations": dict(
        examples=[
            "Three distinct numbers have 3 x 2 x 1 = 6 orders, listed in dictionary order: [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1].",
            "Two numbers have two orders: [[0, 1], [1, 0]].",
        ],
        edge=[
            "Choose each unused number for the next position, recurse, then un-choose it.",
        ],
    ),
    "sort-array": dict(
        examples=[
            "Sorted: [1, 2, 3, 5].",
            "Duplicates stay: [0, 0, 1, 1, 2, 5].",
        ],
        edge=[
            "Merge sort: split in half, sort each half, then merge the two sorted halves in O(n log n).",
        ],
    ),
    "min-moves-equal-ii": dict(
        examples=[
            "Move everything to the median, 2: 1 + 0 + 1 = 2 moves.",
            "Sorted: 1, 2, 9, 10. Any target between 2 and 9 costs the same; to 2 that is 1 + 0 + 7 + 8 = 16.",
        ],
        edge=[
            "The median minimises the total distance; the average doesn't.",
        ],
    ),
    "kth-smallest-bst": dict(
        examples=[
            "In sorted order the values are 1, 2, 3, 4, so the smallest is 1.",
            "In order: 1, 2, 3, 4, 5, 6. The 3rd is 3.",
        ],
        edge=[
            "An inorder traversal visits a BST in sorted order; stop at the k-th node.",
        ],
    ),
    "xor-operation-array": dict(
        examples=[
            "The numbers are 0, 2, 4, 6, 8, and 0 ^ 2 ^ 4 ^ 6 ^ 8 = 8.",
            "The numbers are 3, 5, 7, 9, and 3 ^ 5 ^ 7 ^ 9 = 8.",
        ],
        edge=[
            "A simple loop over n values is enough.",
        ],
    ),
    "max-nesting-depth": dict(
        examples=[
            "The (8) sits inside two other pairs, three deep: 3.",
            "(((3))) is three deep: 3.",
        ],
        edge=[
            "Count +1 for \"(\" and -1 for \")\" and keep the largest value reached.",
        ],
    ),
    "previous-smaller-element": dict(
        examples=[
            "Nothing is left of 4 (-1). 4 is left of 5 and smaller (4). Nothing smaller is left of 2 (-1). 2 is nearest for both 10 and 8: [-1, 4, -1, 2, 2].",
            "Each number is smaller than everything before it: [-1, -1, -1].",
        ],
        edge=[
            "Keep an increasing stack; pop values that aren't smaller than the current one.",
        ],
    ),
    "check-sorted-rotated": dict(
        examples=[
            "3, 4, 5 then 1, 2: there is one drop (5 -> 1) and the end wraps back up to the start: true.",
            "2 -> 1 is a drop, and so is 4 -> 2 when wrapping round: two drops, false.",
        ],
        edge=[
            "Count places where a value is bigger than the next (wrapping round); at most one is allowed.",
        ],
    ),
    "roman-to-integer": dict(
        examples=[
            "III is 1 + 1 + 1 = 3.",
            "L = 50, V = 5 and III = 3: 58.",
        ],
        edge=[
            "Subtract a symbol when the next one is bigger: MCMXCIV = 1000 + 900 + 90 + 4 = 1994.",
        ],
    ),
    "max-path-sum": dict(
        examples=[
            "2 -> 1 -> 3 adds up to 6.",
            "15 -> 20 -> 7 adds up to 42; going up to -10 would only lower it.",
        ],
        edge=[
            "A path can skip the root, and you can leave out a subtree that would only subtract.",
            "With all negatives, the answer is the single largest value.",
        ],
    ),
    "boats-to-save-people": dict(
        examples=[
            "1 + 2 = 3 fits in one boat: 1.",
            "3 needs a boat alone; 2 + 1 share one; the other 2 goes alone: 3 boats.",
        ],
        edge=[
            "Sort, and pair the heaviest person with the lightest whenever they fit.",
        ],
    ),
    "valid-anagram": dict(
        examples=[
            "Both words have three a's, one n, g, r and m: true.",
            "\"rat\" has a t and \"car\" has a c: false.",
        ],
        edge=[
            "Different lengths are never anagrams.",
        ],
    ),
    "kth-missing-positive": dict(
        examples=[
            "The missing numbers are 1, 5, 6, 8, 9, ... The 5th is 9.",
            "1-4 are all there, so the missing ones are 5, 6, ... The 2nd is 6.",
        ],
        edge=[
            "Before index i, arr[i] - (i + 1) numbers are missing; binary search where that reaches k.",
        ],
    ),
    "split-array-largest-sum": dict(
        examples=[
            "Split as [7, 2, 5] (14) and [10, 8] (18). The larger sum, 18, is the smallest possible.",
            "Split as [1, 2, 3] (6) and [4, 5] (9): 9.",
        ],
        edge=[
            "Binary search the answer between the biggest number and the total sum.",
        ],
    ),
    "reverse-stack-recursive": dict(
        examples=[
            "The old top (2) ends up at the bottom and the old bottom (4) on top: [2, 3, 1, 4].",
            "Two values simply swap places: [2, 1].",
        ],
        edge=[
            "Pop the top, reverse the rest, then insert the popped value at the bottom, all with recursion.",
        ],
    ),
    "maximum-gap": dict(
        examples=[
            "Sorted: 1, 3, 6, 9. The gaps are 2, 3 and 3, so the largest is 3.",
            "Fewer than two numbers: 0.",
        ],
        edge=[
            "Sorting works; buckets of size (max - min) / (n - 1) do it in linear time.",
        ],
    ),
    "subsets": dict(
        examples=[
            "Every combination of taking or skipping each number, in dictionary order: [], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3].",
            "One number: the empty set and [0].",
        ],
        edge=[
            "n numbers give 2^n subsets, including the empty one.",
        ],
    ),
    "linear-search": dict(
        examples=[
            "2 first appears at index 1.",
            "5 isn't there: -1.",
        ],
        edge=[
            "Return the first match, not the last.",
        ],
    ),
    "left-right-sum-differences": dict(
        examples=[
            "Left and right sums: 0 vs 15 (15), 10 vs 11 (1), 14 vs 3 (11), 22 vs 0 (22): [15, 1, 11, 22].",
            "Both sides are empty: [0].",
        ],
        edge=[
            "Right sum = total - left sum - the element itself.",
        ],
    ),
    "max-average-subarray": dict(
        examples=[
            "The windows of 4 sum to 2, 51 and 42. The best is 51, an average of 51 / 4 = 12.75.",
            "One number: 5.",
        ],
        edge=[
            "Compare sums, and divide only once at the end.",
        ],
    ),
    "shortest-distance-to-char": dict(
        examples=[
            "The e's are at 3, 5, 6 and 11. Each position takes its distance to the nearest one: [3, 2, 1, 0, 1, 0, 0, 1, 2, 2, 1, 0].",
            "The only b is at the end: [3, 2, 1, 0].",
        ],
        edge=[
            "Do one pass from the left and one from the right, keeping the smaller distance.",
        ],
    ),
    "min-swaps-group-ones": dict(
        examples=[
            "There are three 1s, so look at windows of 3. [0, 1, 1] at indices 2-4 has just one 0, and one swap fills it: 1.",
            "There are five 1s. The best circular window of 5 holds two 0s: 2 swaps.",
        ],
        edge=[
            "The array is circular, so windows can wrap round the end.",
        ],
    ),
    "largest-number": dict(
        examples=[
            "\"2\" + \"10\" = \"210\" beats \"102\": \"210\".",
            "Order the numbers so each pair reads bigger joined one way than the other: 9, 5, 34, 3, 30 gives \"9534330\".",
        ],
        edge=[
            "All zeros give \"0\", not \"00\".",
            "Compare a + b with b + a as strings.",
        ],
    ),
    "missing-number": dict(
        examples=[
            "The range is 0-3 and 2 is missing: 2.",
            "The range is 0-2 (n = 2) and 2 is missing: 2.",
        ],
        edge=[
            "0 + 1 + ... + n = n(n + 1)/2; subtract the actual sum.",
        ],
    ),
    "students-unable-to-eat": dict(
        examples=[
            "The queue rotates until everyone gets a matching sandwich: 0.",
            "After the top 1, 0, 0 are taken, the next sandwich is a 0 but every remaining student wants 1: 3.",
        ],
        edge=[
            "The queue order doesn't matter: count preferences and stop at the first sandwich nobody wants.",
        ],
    ),
    "prefix-xor-original": dict(
        examples=[
            "arr[0] = 5, then 5 ^ 2 = 7, 2 ^ 0 = 2, 0 ^ 3 = 3, 3 ^ 1 = 2: [5, 7, 2, 3, 2].",
            "One value: [13].",
        ],
        edge=[
            "arr[i] = pref[i] ^ pref[i - 1], because XOR undoes itself.",
        ],
    ),
    "shortest-job-first": dict(
        examples=[
            "Run 1, 2, 3, 4, 7 in that order. The waits are 0, 1, 3, 6 and 10, a total of 20; 20 / 5 = 4.",
            "The waits are 0, 1, 3 and 6, a total of 10; 10 / 4 = 2.5, rounded down to 2.",
        ],
        edge=[
            "Each job waits for the sum of all the shorter jobs before it.",
        ],
    ),
    "ninja-training": dict(
        examples=[
            "Day 1 activity 3 (5), day 2 activity 1 (3), day 3 activity 2 (3): 11.",
            "70, then 50 (not the same activity), then 90: 210.",
        ],
        edge=[
            "The best choice for today depends on what you did yesterday; keep a DP per (day, last activity).",
        ],
    ),
    "inorder-traversal": dict(
        examples=[
            "Left, node, right: 1 has no left child, then 1, then its right subtree gives 3 before 2: [1, 3, 2].",
            "An empty tree gives [].",
        ],
        edge=[
            "Iteratively, push left children onto a stack until you can't, then pop and go right.",
        ],
    ),
    "middle-linked-list": dict(
        examples=[
            "Five nodes: the middle is the 3rd, so return [3, 4, 5].",
            "Six nodes have two middles (3 and 4); return the second: [4, 5, 6].",
        ],
        edge=[
            "A fast pointer moving two steps lands at the end exactly when the slow one reaches the middle.",
        ],
    ),
    "longest-palindromic-subsequence": dict(
        examples=[
            "Skip the a and \"bbbb\" remains, which reads the same both ways: 4.",
            "\"bb\" is the longest palindrome you can pick out: 2.",
        ],
        edge=[
            "It equals the longest common subsequence of s and s reversed.",
        ],
    ),
    "task-scheduler": dict(
        examples=[
            "A and B each appear 3 times and need 2 gaps: A B idle A B idle A B, 8 slots.",
            "With n = 1, no task repeats back to back in A C A B D B, so no idle time is needed: 6.",
        ],
        edge=[
            "The answer is never less than the number of tasks.",
            "Frame it around the most frequent task: (maxCount - 1) x (n + 1) + the number of tasks that share maxCount.",
        ],
    ),
    "count-palindromic-substrings": dict(
        examples=[
            "Only the three single letters are palindromes: 3.",
            "Three \"a\", two \"aa\" and one \"aaa\": 6.",
        ],
        edge=[
            "Expand around every centre (each letter and each gap) and count each success.",
        ],
    ),
    "reverse-vowels": dict(
        examples=[
            "The vowels e and o swap: \"holle\".",
            "The vowels e, e, o, e become e, o, e, e in the same slots: \"leotcede\".",
        ],
        edge=[
            "Upper-case vowels count too.",
        ],
    ),
    "leaders": dict(
        examples=[
            "17 beats everything after it, and so do 5 and the last element 2: [17, 5, 2].",
            "Only the last element has nothing bigger after it: [3].",
        ],
        edge=[
            "Scan from the right, keeping the largest seen so far.",
        ],
    ),
    "daily-temperatures": dict(
        examples=[
            "73 waits 1 day for 74, 74 waits 1 for 75, 75 waits 4 days for 76, and so on; 76 and the final 73 never see a warmer day: [1, 1, 4, 2, 1, 1, 0, 0].",
            "Every day is warmer than the one before, except the last: [1, 1, 1, 0].",
        ],
        edge=[
            "A stack of days still waiting resolves each one when a warmer day arrives.",
        ],
    ),
    "stock-ii": dict(
        examples=[
            "Buy at 1, sell at 5 (+4); buy at 3, sell at 6 (+3): 7.",
            "The price rises every day; selling at 5 after buying at 1 gives 4, the same as collecting every daily rise.",
        ],
        edge=[
            "Add up every positive day-to-day increase.",
        ],
    ),
    "level-order": dict(
        examples=[
            "One list per level, left to right: [3], then [9, 20], then [15, 7].",
            "A single node: [[1]].",
        ],
        edge=[
            "Process exactly as many nodes as the queue held at the start of each round; that's one level.",
        ],
    ),
    "running-median": dict(
        examples=[
            "5 alone is 5. 5 and 15 average to 10. 1, 5, 15 has middle 5. 1, 3, 5, 15 averages its middle two, (3 + 5) / 2 = 4: [5, 10, 5, 4].",
            "5, then (5 + 10) / 2 = 7.5 rounded down to 7, then 10: [5, 7, 10].",
        ],
        edge=[
            "Keep the lower half in a max-heap and the upper half in a min-heap, balanced in size.",
        ],
    ),
    "unique-occurrences": dict(
        examples=[
            "1 appears 3 times, 2 twice and 3 once; all different: true.",
            "1 and 2 both appear once: false.",
        ],
        edge=[
            "Count the values, then check that the counts themselves don't repeat.",
        ],
    ),
    "lucky-integer": dict(
        examples=[
            "2 appears exactly twice: 2.",
            "1 appears once, 2 twice and 3 three times; all are lucky, and the largest is 3.",
        ],
        edge=[
            "If no value matches its count, return -1: [2, 2, 2] gives -1.",
        ],
    ),
    "spiral-matrix-ii": dict(
        examples=[
            "Write 1, 2, 3 across the top, 4, 5 down the right, 6, 7 back along the bottom, 8 up the left and 9 in the middle.",
            "A 1 x 1 matrix holds just 1.",
        ],
        edge=[
            "After each side, move that boundary inward.",
        ],
    ),
    "excel-column-title": dict(
        examples=[
            "Column 1 is the first letter: \"A\".",
            "28 = 1 x 26 + 2, which is A then B: \"AB\".",
        ],
        edge=[
            "There's no zero digit, so subtract 1 before each step: 26 is \"Z\" and 701 is \"ZY\".",
        ],
    ),
    "top-k-frequent": dict(
        examples=[
            "1 appears 3 times and 2 twice: [1, 2].",
            "One number: [1].",
        ],
        edge=[
            "Ties go to the smaller value.",
        ],
    ),
    "remove-duplicates-list": dict(
        examples=[
            "The second 1 is skipped: [1, 2].",
            "One copy of each: [1, 2, 3].",
        ],
        edge=[
            "Because the list is sorted, copies are always next to each other.",
        ],
    ),
    "factorial": dict(
        examples=[
            "5! = 5 x 4 x 3 x 2 x 1 = 120.",
            "0! is defined as 1.",
        ],
        edge=[
            "1! is also 1; that is where the recursion stops.",
        ],
    ),
    "subsets-ii": dict(
        examples=[
            "The two 2s are identical, so [1, 2] and [2] appear only once each: [], [1], [1, 2], [1, 2, 2], [2], [2, 2].",
            "One number: [] and [0].",
        ],
        edge=[
            "Sort, then skip a value equal to the previous one at the same level.",
        ],
    ),
    "max-width-tree": dict(
        examples=[
            "The third level runs from 5 to 9, counting the empty spot between them: 4 positions.",
            "On the deepest level, 6 is at the far left and 7 at the far right, 7 positions apart counting the gaps.",
        ],
        edge=[
            "Number nodes like a heap (left 2i, right 2i + 1); the width is last - first + 1 on each level.",
        ],
    ),
    "binary-gap": dict(
        examples=[
            "22 is 10110. Its 1s are at positions 1, 2 and 4, so the gaps are 1 and 2: 2.",
            "8 is 1000, with only one 1: 0.",
        ],
        edge=[
            "Measure between neighbouring 1s only.",
        ],
    ),
    "rank-transform": dict(
        examples=[
            "10 is smallest (rank 1), then 20, 30, 40: [4, 1, 2, 3].",
            "Equal values share rank 1: [1, 1, 1].",
        ],
        edge=[
            "Ranks have no gaps: [10, 10, 20] gives [1, 1, 2].",
        ],
    ),
    "count-digits": dict(
        examples=[
            "12345 has 5 digits.",
            "0 still has one digit: 1.",
        ],
        edge=[
            "Divide by 10 until the number is 0, but handle 0 itself separately.",
        ],
    ),
    "maximum-xor-pair": dict(
        examples=[
            "5 = 00101 and 25 = 11001 differ in the top bits, giving 11100 = 28, the best pair.",
            "Some pair in the list XORs to 1111111, which is 127.",
        ],
        edge=[
            "Build the answer bit by bit from the top, checking whether a pair can produce each 1 (a prefix set or a binary trie).",
        ],
    ),
    "maximal-rectangle": dict(
        examples=[
            "Rows 1 and 2, columns 2 to 4 are all 1s: a 2 x 3 rectangle, area 6.",
            "No 1s at all: 0.",
        ],
        edge=[
            "Build bar heights row by row and reuse Largest Rectangle in Histogram on each row.",
        ],
    ),
    "make-network-connected": dict(
        examples=[
            "0, 1 and 2 form a triangle, so one cable is spare. Move it to connect computer 3: 1.",
            "There are three groups ({0, 1, 2, 3}, {4}, {5}) and 5 cables, enough for 6 computers. Joining three groups takes 2 moves.",
        ],
        edge=[
            "n computers need at least n - 1 cables; with fewer, return -1.",
        ],
    ),
}
