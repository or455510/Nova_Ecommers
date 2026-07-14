<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Catalog\app\Models\Category;
use Modules\Catalog\app\Models\Product;
use Modules\Coupons\app\Models\Coupon;
use Modules\Marketers\app\Models\MarketerProfile;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin1@glall.local'],
            ['full_name' => 'مدير المتجر', 'name' => 'مدير المتجر', 'password' => Hash::make('password'), 'role' => 'ADMIN', 'status' => 'ACTIVE', 'loyalty_points' => 250]
        );

        User::firstOrCreate(
            ['email' => 'customer@glall.local'],
            ['full_name' => 'عميل تجريبي', 'name' => 'عميل تجريبي', 'password' => Hash::make('password'), 'role' => 'CUSTOMER', 'status' => 'ACTIVE', 'loyalty_points' => 80]
        );

        $categories = [
            ['arabic-thobe', 'الثوب العربي', 'imge/saudi-1.jpeg'],
            ['bisht', 'البشت', 'imge/bisht-19.jpeg'],
            ['shemagh', 'الشماغ', 'imge/gulf-10.jpeg'],
            ['jalabiya', 'جلاليب رجالي وأطفالي', 'imge/jala-1.jpeg'],
            ['cufflink', 'كبك سعودي', 'imge/WhatsApp Image 2026-03-31 at 12.55.37 AM.jpeg'],
            ['slippers', 'نعال رجالي', 'imge/slip-1.jpeg'],
            ['abaya', 'عبايه خليجي حريمي', 'imge/WhatsApp Image 2026-03-31 at 12.31.25 AM.jpeg'],
            ['veil', 'نقاب', 'imge/veil-1.jpeg'],
            ['watches', 'الساعات', 'imge/clock-1.jpeg'],
            ['perfumes', 'العطور', 'imge/per-1.jpeg'],
        ];

        foreach ($categories as $index => [$slug, $name, $imagePath]) {
            $category = Category::updateOrCreate(
                ['slug' => $slug],
                ['name' => $name, 'image_url' => $imagePath, 'sort_order' => $index]
            );

            Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $category->id,
                    'name' => $name,
                    'sku' => 'SKU-'.$index,
                    'description' => 'منتج عصري من Nova بتصميم أنيق وجودة عالية.',
                    'short_description' => 'جودة عالية وتصميم عربي أصيل',
                    'price' => [699, 2500, 199, 450, 180, 320, 900, 120, 700, 350][$index] ?? 199,
                    'compare_at_price' => $index % 2 ? null : ([850, 0, 250, 550, 250, 400, 1200, 200, 850, 450][$index] ?? 0),
                    'stock' => 10 + $index,
                    'is_featured' => $index < 6,
                    'featured_order' => 10 - $index,
                    'image_url' => $imagePath,
                    'rating' => 4.5,
                    'reviews_count' => 12,
                ]
            );
        }

        Coupon::firstOrCreate(
            ['code' => 'WELCOME50'],
            ['name' => 'خصم الترحيب', 'type' => 'PERCENTAGE', 'value' => 50, 'minimum_amount' => 200, 'status' => 'ACTIVE']
        );

        MarketerProfile::firstOrCreate(
            ['code' => 'GLALL10'],
            ['name' => 'مسوق تجريبي', 'email' => 'marketer@glall.local', 'commission_rate' => 10, 'total_sales' => 15000, 'earned_commission' => 1500, 'total_orders' => 12]
        );
    }
}
