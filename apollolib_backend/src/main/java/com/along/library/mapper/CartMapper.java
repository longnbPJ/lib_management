package com.along.library.mapper;

import com.along.library.dto.response.CartBookCopyResponse;
import com.along.library.dto.response.CartResponse;
import com.along.library.entity.cart.Cart;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.stream.Collectors;

@Component
public class CartMapper {

    public CartResponse toResponse(Cart cart) {
        return new CartResponse(
                cart.getCartId(),
                cart.getAccount().getAccountId(),
                cart.getAddedAt(),
                cart.getItems().stream()
                        .map(item -> new CartBookCopyResponse(
                                item.getBookCopy().getBookCopyId(),
                                item.getBookCopy().getIsbn(),
                                item.getBookCopy().getBook().getBookName(),
                                item.getBookCopy().getBookCopyCondition().multiply(BigDecimal.valueOf(100)) // nhân 100
                                        .setScale(0, RoundingMode.HALF_UP),
                                item.getBookCopy().getBook().getImage(),
                                item.getBookCopy().getBook().getBookId(),
                                item.getBookCopy().getBook().getMarketPrice()
                        ))
                        .collect(Collectors.toList())
        );
    }

}
