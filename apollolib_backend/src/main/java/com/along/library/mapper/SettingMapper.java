package com.along.library.mapper;

import com.along.library.dto.request.SettingRequest;
import com.along.library.dto.response.SettingResponse;
import com.along.library.entity.Setting;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface SettingMapper{
    Setting toSetting(SettingRequest request);
    SettingResponse toSettingResponse(Setting setting);
}
