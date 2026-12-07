package com.along.library.entity.cart;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartBookCopyId implements Serializable {
    @Column(name = "cart_id")
    private Integer cartId;

    @Column(name = "copy_id")
    private Integer copyId;
}
