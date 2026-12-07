package com.along.library.mapper;

import com.along.library.dto.request.PromotionRequest;
import com.along.library.dto.response.PromotionResponse;
import com.along.library.entity.promotion.Promotion;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PromotionMapper {

    @Mapping(target = "promotionId", ignore = true)
    @Mapping(target = "status", source = "status")
    @Mapping(target = "type", source = "type")
    @Mapping(target = "quantity", source = "quantity")
    @Mapping(target = "usedQuantity", constant = "0")
    Promotion toPromotion(PromotionRequest request);

    @Mapping(target = "status", source = "status")
    @Mapping(target = "type", source = "type")
    @Mapping(target = "quantity", source = "quantity")
    @Mapping(target = "usedQuantity", source = "usedQuantity")
    PromotionResponse toPromotionResponse(Promotion promotion);

    @Mapping(target = "status", source = "status")
    @Mapping(target = "type", source = "type")
    @Mapping(target = "quantity", source = "quantity")
    @Mapping(target = "usedQuantity", source = "usedQuantity")
    void updatePromotionFromRequest(PromotionRequest request, @MappingTarget Promotion promotion);

    List<PromotionResponse> toPromotionResponseList(List<Promotion> promotions);

}

