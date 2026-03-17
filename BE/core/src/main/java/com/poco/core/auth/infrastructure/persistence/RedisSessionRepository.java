package com.poco.core.auth.infrastructure.persistence;

import com.poco.core.auth.domain.model.Session;
import com.poco.core.auth.domain.repository.SessionRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RedisSessionRepository extends CrudRepository<Session, String>, SessionRepository {
}
