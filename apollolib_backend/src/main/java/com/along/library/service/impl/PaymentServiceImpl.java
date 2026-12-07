package com.along.library.service.impl;

import com.along.library.dto.response.BorrowedBookItemResponse;
import com.along.library.dto.response.PaymentHistoryResponse;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.repository.PaymentRepository;
import com.along.library.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
    private final PaymentRepository paymentRepository;
    private final BorrowOrderRepository borrowOrderRepository;
    @Override
    public List<PaymentHistoryResponse> getMyPaymentHistory(Integer accountId) {
        List<PaymentHistoryResponse> payments = paymentRepository.findHistoryByUser(accountId);

        for (PaymentHistoryResponse ph : payments) {

            BorrowOrder order = borrowOrderRepository.findById(ph.getOrderId()).orElse(null);

            if (order != null) {
                List<BorrowedBookItemResponse> books =
                        order.getDetails()
                                .stream()
                                .map(d -> new BorrowedBookItemResponse(
                                        d.getCopy().getBookCopyId(),
                                        d.getCopy().getBook().getBookId(),
                                        d.getCopy().getBook().getBookName(),
                                        d.getCopy().getBook().getImage(),
                                        d.getBorrowedDate()
                                ))
                                .toList();

                ph.setBooks(books);
            }
        }

        return payments;
    }
}
