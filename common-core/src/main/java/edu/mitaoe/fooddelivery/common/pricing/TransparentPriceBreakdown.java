package edu.mitaoe.fooddelivery.common.pricing;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class TransparentPriceBreakdown {
    private BigDecimal itemSubtotal;
    private BigDecimal packagingFee;
    private BigDecimal deliveryFee;
    private BigDecimal platformFee;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    public TransparentPriceBreakdown() {}

    public TransparentPriceBreakdown(BigDecimal itemSubtotal, BigDecimal packagingFee, BigDecimal deliveryFee,
                                     BigDecimal platformFee, BigDecimal taxAmount, BigDecimal discountAmount,
                                     BigDecimal totalAmount) {
        this.itemSubtotal = itemSubtotal;
        this.packagingFee = packagingFee;
        this.deliveryFee = deliveryFee;
        this.platformFee = platformFee;
        this.taxAmount = taxAmount;
        this.discountAmount = discountAmount;
        this.totalAmount = totalAmount;
    }

    public BigDecimal getItemSubtotal() {
        return itemSubtotal;
    }

    public void setItemSubtotal(BigDecimal itemSubtotal) {
        this.itemSubtotal = itemSubtotal;
    }

    public BigDecimal getPackagingFee() {
        return packagingFee;
    }

    public void setPackagingFee(BigDecimal packagingFee) {
        this.packagingFee = packagingFee;
    }

    public BigDecimal getDeliveryFee() {
        return deliveryFee;
    }

    public void setDeliveryFee(BigDecimal deliveryFee) {
        this.deliveryFee = deliveryFee;
    }

    public BigDecimal getPlatformFee() {
        return platformFee;
    }

    public void setPlatformFee(BigDecimal platformFee) {
        this.platformFee = platformFee;
    }

    public BigDecimal getTaxAmount() {
        return taxAmount;
    }

    public void setTaxAmount(BigDecimal taxAmount) {
        this.taxAmount = taxAmount;
    }

    public BigDecimal getDiscountAmount() {
        return discountAmount;
    }

    public void setDiscountAmount(BigDecimal discountAmount) {
        this.discountAmount = discountAmount;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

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

        return new TransparentPriceBreakdown(
                subtotal.setScale(2, RoundingMode.HALF_UP),
                packaging,
                delivery,
                platform,
                gst,
                appliedDiscount,
                total
        );
    }
}
