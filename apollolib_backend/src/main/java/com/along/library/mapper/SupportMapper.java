package com.along.library.mapper;

import com.along.library.dto.request.support.SupportCreateRequest;
import com.along.library.dto.request.support.SupportUpdateRequest;
import com.along.library.dto.response.support.SupportResponse;
import com.along.library.entity.support.Support;
import org.mapstruct.*;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SupportMapper {

    Support toSupport(SupportCreateRequest request);

    SupportResponse toSupportResponse(Support support);


    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateSupportFromRequest(SupportUpdateRequest request, @MappingTarget Support support);
}
