<?php

if (! function_exists('money_egp')) {
    function money_egp($value): string
    {
        return number_format((float) $value, 0, '.', ',').' ج.م';
    }
}

if (! function_exists('image_url')) {
    function image_url(?string $path = null): string
    {
        $fallback = 'imge/img.jpg';
        $path = trim((string) $path);

        if ($path === '') {
            return asset($fallback);
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '//')) {
            return $path;
        }

        $path = ltrim(str_replace('\\', '/', $path), '/');
        $legacyStoreImages = [
            'assets/store/thobe.svg' => 'imge/saudi-1.jpeg',
            'assets/store/bisht.svg' => 'imge/bisht-19.jpeg',
            'assets/store/shemagh.svg' => 'imge/gulf-10.jpeg',
            'assets/store/cufflink.svg' => 'imge/WhatsApp Image 2026-03-31 at 12.55.37 AM.jpeg',
            'assets/store/slippers.svg' => 'imge/slip-1.jpeg',
            'assets/store/abaya.svg' => 'imge/WhatsApp Image 2026-03-31 at 12.31.25 AM.jpeg',
            'assets/store/veil.svg' => 'imge/veil-1.jpeg',
            'assets/store/watch.svg' => 'imge/clock-1.jpeg',
            'assets/store/perfume.svg' => 'imge/per-1.jpeg',
            'assets/store/default.svg' => $fallback,
        ];

        $path = $legacyStoreImages[$path] ?? $path;

        return asset(is_file(public_path($path)) ? $path : $fallback);
    }
}

if (! function_exists('media_url')) {
    function media_url(?string $path = null): string
    {
        return image_url($path);
    }
}

if (! function_exists('product_image')) {
    function product_image($product): string
    {
        $image = filled($product->image_url)
            ? $product->image_url
            : optional($product->images->first())->url;

        return image_url($image);
    }
}

if (! function_exists('category_image')) {
    function category_image($category): string
    {
        return image_url($category->image_url);
    }
}

if (! function_exists('stars_ar')) {
    function stars_ar($rating): string
    {
        $rounded = (int) round($rating ?: 0);

        return str_repeat('★', min(5, $rounded)).str_repeat('☆', max(0, 5 - $rounded));
    }
}
