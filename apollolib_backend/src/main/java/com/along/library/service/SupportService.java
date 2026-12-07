package com.along.library.service;

import com.along.library.dto.request.support.SupportCreateRequest;
import com.along.library.dto.request.support.SupportUpdateRequest;
import com.along.library.dto.response.support.SupportResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.support.Support;
import com.along.library.entity.support.SupportStatus;
import com.along.library.entity.support.SupportCategory;
import com.along.library.entity.support.SupportPriority;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.SupportMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.SupportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SupportService {

    private final SupportRepository supportRepository;
    private final AccountRepository accountRepository;
    private final SupportMapper supportMapper;

    @Transactional
    public SupportResponse createSupportTicket(SupportCreateRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Support support = supportMapper.toSupport(request);
        support.setAccount(account);
        support.setStatus(SupportStatus.open);

        Support saved = supportRepository.save(support);
        return supportMapper.toSupportResponse(saved);
    }

    public Page<SupportResponse> getMyTickets(Pageable pageable) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        return supportRepository.findByAccount_AccountId(account.getAccountId(), pageable)
                .map(supportMapper::toSupportResponse);
    }

    public SupportResponse getMyTicketDetail(Integer supportId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Support support = supportRepository.findById(supportId)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        if (!support.getAccount().getAccountId().equals(account.getAccountId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        return supportMapper.toSupportResponse(support);
    }

    public Page<SupportResponse> searchTickets(
            SupportStatus status,
            String priority,
            String category,
            Integer assignedToId,
            String keyword,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            Pageable pageable) {

        return supportRepository.searchSupportTickets(
                status,
                priority != null ? SupportPriority.valueOf(priority.toUpperCase()) : null,
                category != null ? SupportCategory.valueOf(category.toUpperCase()) : null,
                assignedToId,
                keyword,
                fromDate,
                toDate,
                pageable
        ).map(supportMapper::toSupportResponse);
    }

    public SupportResponse getTicketDetail(Integer supportId) {
        Support support = supportRepository.findById(supportId)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));
        return supportMapper.toSupportResponse(support);
    }

    @Transactional
    public SupportResponse updateTicket(Integer supportId, SupportUpdateRequest request) {
        Support support = supportRepository.findById(supportId)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        // Update assignedTo
        if (request.getAssignedToId() != null) {
            Account librarian = accountRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
            support.setAssignedTo(librarian);
        }

        // Update status
        if (request.getStatus() != null) {
            support.setStatus(request.getStatus());
            if (request.getStatus() == SupportStatus.closed) {
                support.setClosedAt(LocalDateTime.now());
                String username = SecurityContextHolder.getContext().getAuthentication().getName();
                Account closedBy = accountRepository.findAccountByUserName(username)
                        .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
                support.setClosedBy(closedBy);
            }
        }

        // Update rating & feedback
        if (request.getRating() != null) {
            support.setRating(request.getRating());
        }
        if (request.getFeedback() != null) {
            support.setFeedback(request.getFeedback());
        }

        Support updated = supportRepository.save(support);
        return supportMapper.toSupportResponse(updated);
    }

    public Integer countOpenTickets() {
        return supportRepository.countByStatus(SupportStatus.open);
    }

    public Integer countInProgressTickets() {
        return supportRepository.countByStatus(SupportStatus.inprogress);
    }

    public Integer countClosedTickets() {
        return supportRepository.countByStatus(SupportStatus.closed);
    }
}