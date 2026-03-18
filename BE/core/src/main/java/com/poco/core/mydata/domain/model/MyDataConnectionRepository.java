package com.poco.core.mydata.domain.model;

import org.springframework.data.repository.Repository;

import java.util.Optional;

public interface MyDataConnectionRepository extends Repository<MyDataConnection, Long> {
    MyDataConnection save(MyDataConnection myDataConnection);
    Optional<MyDataConnection> findByBankUserId(Long bankUserId);
    Optional<MyDataConnection> findById(Long id);
}
