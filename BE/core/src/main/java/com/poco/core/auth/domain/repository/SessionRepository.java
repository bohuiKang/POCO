package com.poco.core.auth.domain.repository;

import com.poco.core.auth.domain.model.Session;

import java.util.Optional;

public interface SessionRepository {
    Session save(Session session);
    Optional<Session> findBySessionId(String sessionId);
}
