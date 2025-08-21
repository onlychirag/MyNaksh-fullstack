def getMinimumCost(product, k):
    n = len(product)
    if n == 0 or k <= 0:
        return 0

    # total number of ones
    S = sum(product)

    # initial window [0..k-1]
    cur = sum(product[:k])
    min_ones = cur

    # slide window to find minimum number of ones in any length-k window
    for i in range(k, n):
        cur += product[i] - product[i-k]
        if cur < min_ones:
            min_ones = cur

    X = min_ones
    # formula for binary array
    cost = (S - X) + (X * (X + 1)) // 2
    return cost

# --- tests from your screenshots ---
print(getMinimumCost([1,1,0,1], 3))   # expect 4
print(getMinimumCost([1,0,1,0,1], 3)) # try other cases
