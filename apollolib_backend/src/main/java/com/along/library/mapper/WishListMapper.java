package com.along.library.mapper;

import com.along.library.dto.response.WishListResponse;
import com.along.library.entity.WishList;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface WishListMapper {

    @Mapping(source = "wishListId", target = "wishListId")
    @Mapping(source = "account.accountId", target = "accountId")
    @Mapping(source = "book.bookId", target = "bookId")
    @Mapping(source = "book.bookName", target = "bookName")
    @Mapping(source = "book.author", target = "author")
    @Mapping(source = "book.image", target = "image")
    WishListResponse toWishListResponse(WishList entity);
}
