package com.along.library.entity.order;

import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class BorrowOrderDetailId implements Serializable {
    private Integer orderId;
    private Integer copyId;
}
