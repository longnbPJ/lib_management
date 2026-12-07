package com.along.library.service.impl;

import com.along.library.dto.request.CartRequest;
import com.along.library.dto.response.CartResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.cart.Cart;
import com.along.library.entity.cart.CartBookCopy;
import com.along.library.entity.cart.CartBookCopyId;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.CartMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.BookCopyRepository;
import com.along.library.repository.CartBookCopyRepository;
import com.along.library.repository.CartRepository;
import com.along.library.repository.*;
import com.along.library.service.CartService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service

@Transactional
@RequiredArgsConstructor
@Slf4j
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final AccountRepository accountRepository;
    private final BookCopyRepository bookCopyRepository;
    private final CartBookCopyRepository cartBookCopyRepository;
    private final CartMapper cartMapper;

    @Override
    public void addToCart(CartRequest req) {
        log.info("AccountID: {}, BookID: {}, Condition: {}, CopyID: {}",
                req.getAccountId(), req.getBookId(), req.getCondition(), req.getCopyId());


        Account account = accountRepository.findById(req.getAccountId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));


        Cart cart = cartRepository.findByAccount(account)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setAccount(account);
                    log.info("Tạo giỏ hàng mới cho user {}", account.getAccountId());
                    return cartRepository.save(newCart);
                });

        // Nếu có copyId -> kiểm tra trực tiếp bản copy đó
        BookCopy copy;
        if (req.getCopyId() != null) {
            copy = bookCopyRepository.findById(req.getCopyId())
                    .orElseThrow(() -> new AppException(ErrorCode.BOOK_COPY_NOT_FOUND));

            // Nếu bản copy không ở trạng thái available

            if (!BookCopyStatus.available.equals(copy.getStatus())) {
                throw new AppException(ErrorCode.OUT_OF_STOCK);
            }


//            // Kiểm tra xem bản copy này đã trong giỏ chưa
//            boolean exists = cartBookCopyRepository.existsByBookCopy_BookCopyId(copy.getBookCopyId());
//            if (exists) {
//                throw new AppException(ErrorCode.OUT_OF_STOCK);
//            }

        } else {
            //  Nếu không có copyId -> tìm bản copy khả dụng như trước
            copy = bookCopyRepository
                    .findFirstAvailableCopyNotInCart(req.getBookId(), req.getCondition(), req.getAccountId())
                    .orElseThrow(() -> new AppException(ErrorCode.OUT_OF_STOCK));
        }

        log.info("Thêm bản copy ID = {} vào giỏ hàng", copy.getBookCopyId());

        //  Tạo bản ghi mới trong cart_book_copy
        CartBookCopy item = new CartBookCopy();
        item.setId(new CartBookCopyId(cart.getCartId(), copy.getBookCopyId()));
        item.setCart(cart);
        item.setBookCopy(copy);

        cartBookCopyRepository.save(item);

    }

    @Override
    public CartResponse getCartByAccount(Integer accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Cart cart = cartRepository.findByAccount(account)
                .orElseThrow(() -> new AppException(ErrorCode.CART_EMPTY));

        List<CartBookCopy> items = cart.getItems();

        Iterator<CartBookCopy> iterator = items.iterator();

        while (iterator.hasNext()) {
            CartBookCopy item = iterator.next();

            BookCopy copy = item.getBookCopy();

            // Nếu copy không còn available => xoá khỏi cart
            if (copy.getStatus() != BookCopyStatus.available) {
                iterator.remove();
            }
        }

        // Sau khi xoá ở memory, phải lưu lại cart
        cart.setItems(items);
        cartRepository.save(cart);

        // MapStruct build response
        return cartMapper.toResponse(cart);
    }
    @Override
    public void removeAllFromCart(Integer accountId, Integer bookId, BigDecimal condition) {
        Cart cart = cartRepository.findByAccount_AccountId(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.CART_NOT_FOUND));

        // Tìm tất cả copyId phù hợp
        List<CartBookCopy> items = cartBookCopyRepository.findByCart_CartId(cart.getCartId());

        List<CartBookCopy> toRemove = items.stream()
                .filter(item -> {
                    Integer bookIdMatch = item.getBookCopy().getBook().getBookId();
                    boolean isSameBook = bookIdMatch.equals(bookId);

                    // bookCopyCondition là dạng 0.85 → *100 = 85
                    long itemConditionPercent = Math.round(
                            item.getBookCopy().getBookCopyCondition().doubleValue() * 100
                    );

                    long requiredCondition = condition.longValue();

                    boolean isSameCondition = (itemConditionPercent == requiredCondition);

                    return isSameBook && isSameCondition;
                })
                .collect(Collectors.toList());

        if (toRemove.isEmpty()) {
            throw new AppException(ErrorCode.BOOK_COPY_NOT_FOUND);
        }

        cartBookCopyRepository.deleteAll(toRemove);
    }

    @Override
    public void clearCart(Integer accountId) {
        Cart cart = cartRepository.findByAccount_AccountId(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.CART_NOT_FOUND));
        cartBookCopyRepository.deleteByCart_CartId(cart.getCartId());
    }

    @Override
    public Map<String, Object> getFirstAvailableCopyForGuest(Integer bookId, BigDecimal condition, List<Integer> excludeIds) {

        List<Object[]> counts = bookCopyRepository.countCopiesByCondition(bookId);

        Optional<Object[]> match = counts.stream()
                .filter(obj -> BigDecimal.valueOf(((Integer) obj[0])).compareTo(condition) == 0)
                .findFirst();

        if (match.isEmpty()) {
            throw new AppException(ErrorCode.OUT_OF_STOCK);
        }

        int availableCount = ((Number) match.get()[1]).intValue();

        BookCopy copy = bookCopyRepository
                .findFirstAvailableCopyForGuest(bookId, condition, excludeIds)
                .orElseThrow(() -> new AppException(ErrorCode.OUT_OF_STOCK));

        Map<String, Object> dto = new HashMap<>();
        dto.put("bookCopyId", copy.getBookCopyId());
        dto.put("availableCount", availableCount);
        dto.put("isbn", copy.getIsbn());

        return dto;
    }


}
