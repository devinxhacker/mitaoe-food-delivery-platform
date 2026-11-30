package edu.mitaoe.fooddelivery.common.pricing;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransparentPriceBreakdown {
    private BigDecimal itemSubtotal;
    private BigDecimal packagingFee;
    private BigDecimal deliveryFee;
    private BigDecimal platformFee;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    public static TransparentPriceBreakdown calculate(BigDecimal subtotal, double distanceKm, double discountPct, BigDecimal maxDiscount) {
        BigDecimal packaging = subtotal.multiply(new BigDecimal("0.04")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal delivery = BigDecimal.valueOf(Math.max(20.0, Math.round(distanceKm * 8.0))).setScale(2, RoundingMode.HALF_UP);
        BigDecimal platform = new BigDecimal("6.00");
        BigDecimal gst = subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);

        BigDecimal rawDiscount = subtotal.multiply(BigDecimal.valueOf(discountPct / 100.0)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal appliedDiscount = (maxDiscount != null && rawDiscount.compareTo(maxDiscount) > 0) ? maxDiscount : rawDiscount;

        BigDecimal total = subtotal
                .add(packaging)
                .add(delivery)
                .add(platform)
                .add(gst)
                .subtract(appliedDiscount)
                .max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        return TransparentPriceBreakdown.builder()
                .itemSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP))
                .packagingFee(packaging)
                .deliveryFee(delivery)
                .platformFee(platform)
                .taxAmount(gst)
                .discountAmount(appliedDiscount)
                .totalAmount(total)
                .build();
    }
}
