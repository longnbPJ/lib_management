package com.along.library.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

public interface UploadImageFile {
    String upload(MultipartFile file) throws IOException;
}
