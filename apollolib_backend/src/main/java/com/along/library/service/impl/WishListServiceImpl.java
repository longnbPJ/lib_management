package com.along.library.service.impl;

import com.along.library.dto.request.WishListRequest;
import com.along.library.dto.response.WishListResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.Book;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.WishList;
import com.along.library.mapper.WishListMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.BookCopyRepository;
import com.along.library.repository.BookRepository;
import com.along.library.repository.WishListRepository;
import com.along.library.service.WishListService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WishListServiceImpl implements WishListService {

    private final WishListRepository wishListRepository;
    private final AccountRepository accountRepository;
    private final BookRepository bookRepository;
    private final WishListMapper wishListMapper;
    private final BookCopyRepository bookCopyRepository;
    @Override
    public List<WishListResponse> getWishlistByAccount(Integer accountId) {
        var wishLists = wishListRepository.findByAccount_AccountId(accountId);

        return wishLists.stream()
                .map(wl -> {
                    WishListResponse dto = wishListMapper.toWishListResponse(wl);

                    long available = bookCopyRepository.countByBook_BookIdAndStatus(
                            wl.getBook().getBookId(),
                            BookCopyStatus.available
                    );
                    dto.setAvailableCopies(available);

                    return dto;
                })
                .toList();
    }

    @Override
    public WishListResponse addToWishlist(WishListRequest request) {
        boolean exists = wishListRepository
                .findByAccount_AccountIdAndBook_BookId(request.getAccountId(), request.getBookId())
                .isPresent();
        if (exists) {
            throw new RuntimeException("Sách đã tồn tại trong wishlist!");
        }

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản"));
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sách"));

        WishList wishList = new WishList();
        wishList.setAccount(account);
        wishList.setBook(book);
        wishList.setAddedAt(LocalDateTime.now());

        WishList saved = wishListRepository.save(wishList);

        WishListResponse dto = wishListMapper.toWishListResponse(saved);

        long available = bookCopyRepository.countByBook_BookIdAndStatus(
                saved.getBook().getBookId(),
                BookCopyStatus.available
        );
        dto.setAvailableCopies(available);

        return dto;
    }

    @Override
    @Transactional
    public void removeFromWishlist(Integer accountId, Integer bookId) {
        wishListRepository.deleteByAccount_AccountIdAndBook_BookId(accountId, bookId);
    }
}
