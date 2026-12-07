package com.along.library.service;

public interface ReservedOrderService {
    void finalizeReservedOrder(Integer orderId);
    void releaseReservedOrder(Integer orderId);
}