package com.along.library.repository;

import com.along.library.entity.account.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Integer> , JpaSpecificationExecutor<Account> {
    Optional<Account> findAccountByEmail(String email);
    Optional<Account> findAccountByUserName(String userName);
    boolean existsAccountByEmail(String email);
    boolean existsAccountByUserName(String userName);
    boolean existsAccountByPhone(String phone);
    @Query("SELECT a FROM Account a WHERE a.role.roleId = 3 AND a.status = 'active'")
    List<Account> findAllByLibrarian();
    List<Account> findByRoleRoleId(Integer roleId);
}
