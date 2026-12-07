package com.along.library.mapper;

import com.along.library.dto.response.OfflineOrderResponse;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderDetail;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    @Mapping(source = "orderId", target = "orderId")

    @Mapping(source = "borrower.accountId", target = "borrowerId")
    @Mapping(source = "borrower.fullName", target = "borrowerName")
    @Mapping(source = "borrower.phone", target = "borrowerPhone")
    @Mapping(source = "borrower.email", target = "borrowerEmail")

    @Mapping(source = "createdBy.accountId", target = "createdById")
    @Mapping(source = "createdBy.fullName", target = "createdByName")

    @Mapping(source = "borrowDate", target = "borrowDate")
    @Mapping(source = "feeStartDate", target = "feeStartDate")
    @Mapping(source = "returnDeadline", target = "returnDeadline")
    @Mapping(source = "orderStatus", target = "orderStatus")

    @Mapping(source = "depositAmount", target = "depositAmount")
    @Mapping(source = "baseFee", target = "baseFee")
    @Mapping(source = "extraFeeTotal", target = "extraFeeTotal")
    @Mapping(source = "totalAmount", target = "totalAmount")

    @Mapping(source = "promotion.code", target = "promotionCode")

    @Mapping(source = "details", target = "copies", qualifiedByName = "mapCopies")
    OfflineOrderResponse toResponse(BorrowOrder order);


    @Named("mapCopies")
    static List<OfflineOrderResponse.BookCopyItem> mapCopies(List<BorrowOrderDetail> details) {
        return details.stream().map(d ->
                OfflineOrderResponse.BookCopyItem.builder()
                        .isbn(d.getCopy().getIsbn())
                        .bookName(d.getCopy().getBook().getBookName())
                        .copyCode(d.getCopy().getCopyCode())
                        .finalPrice(d.getCopy().getBook().getMarketPrice().multiply(d.getCopy().getBookCopyCondition()))
                        .bookCopyCondition(d.getCopy().getBookCopyCondition())
                        .build()
        ).collect(Collectors.toList());
    }
}
