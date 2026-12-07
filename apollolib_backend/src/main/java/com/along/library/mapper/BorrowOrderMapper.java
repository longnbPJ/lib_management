package com.along.library.mapper;

import com.along.library.dto.response.BorrowOrderResponse;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface BorrowOrderMapper {

    @Mapping(source = "borrower.fullName", target = "borrowerName")
    @Mapping(source = "borrower.phone", target = "borrowerPhone")
    @Mapping(source = "borrower.email", target = "borrowerEmail")

    @Mapping(source = "createdBy.fullName", target = "createdByName")

    @Mapping(source = "promotion.code", target = "promotionCode")
    @Mapping(source = "promotion.discountPercent", target = "discountPercent")
    @Mapping(source = "details", target = "totalCopies", qualifiedByName = "countCopies")
    @Mapping(source = "details", target = "copies", qualifiedByName = "mapCopies")
    @Mapping(source = "extraFeePerDay", target = "extraFeePerDay")
    @Mapping(target = "hasPendingRefund", ignore = true)
    @Mapping(target = "shippingFee", source = "shippingFee")
    @Mapping(target = "ghnOrderCode", source = "ghnOrderCode")

    BorrowOrderResponse toResponse(BorrowOrder order);

    @Named("countCopies")
    default Integer countCopies(java.util.List<?> details) {
        return details == null ? 0 : details.size();
    }

    @Named("mapCopies")
    default List<BorrowOrderResponse.BookCopyItem> mapCopies(List<BorrowOrderDetail> details) {
        if (details == null) return null;

        return details.stream().map(d -> {
            var copy = d.getCopy();
            if (copy == null) return null;

            var book = copy.getBook();
            if (book == null) return null;
            var finalPrice = d.getPriceAtTime();

            return BorrowOrderResponse.BookCopyItem.builder()
                    .copyId(copy.getBookCopyId())
                    .isbn(copy.getIsbn())
                    .bookName(book.getBookName())
                    .copyCode(copy.getCopyCode())
                    .bookCopyCondition(d.getBorrowBookCopyCondition())
                    .returnBookCopyCondition(d.getReturnBookCopyCondition())
                    .finalPrice(finalPrice)                    .build();
        }).toList();
    }
}
