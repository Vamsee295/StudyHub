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
}
