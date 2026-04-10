#include <iostream>
#include <algorithm>

// 1. Lineal: O(n)
int busquedaLineal(int arr[], int n, int x) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) return i;
    }
    return -1;
}

// Helper para Binaria y Exponencial
int busquedaBinariaRange(int arr[], int l, int r, int x) {
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (arr[m] == x) return m;
        if (arr[m] < x) l = m + 1;
        else r = m - 1;
    }
    return -1;
}

// 2. Binaria: O(log n)
int busquedaBinaria(int arr[], int n, int x) {
    return busquedaBinariaRange(arr, 0, n - 1, x);
}

// 3. Exponencial: O(log n)
int busquedaExponencial(int arr[], int n, int x) {
    if (arr[0] == x) return 0;
    int i = 1;
    while (i < n && arr[i] <= x) i = i * 2;
    return busquedaBinariaRange(arr, i / 2, std::min(i, n - 1), x);
}

// 4. Interpolación: O(log(log n))
int busquedaInterpolacion(int arr[], int n, int x) {
    int low = 0, high = n - 1;
    while (low <= high && x >= arr[low] && x <= arr[high]) {
        if (low == high) {
            if (arr[low] == x) return low;
            return -1;
        }
        int pos = low + (((double)(high - low) / (arr[high] - arr[low])) * (x - arr[low]));
        if (arr[pos] == x) return pos;
        if (arr[pos] < x) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}