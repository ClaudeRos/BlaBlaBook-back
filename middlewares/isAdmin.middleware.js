export function authorize(...allowedRoles) {
  return (req, res, next) => {
 
    if (!req.user) {
      return res.status(401).json({
        error: "Vous devez être connecté pour accéder à cette ressource."
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Vous n'avez pas les permissions nécessaires pour accéder à cette ressource."
      });
    }

    next();
  };
}