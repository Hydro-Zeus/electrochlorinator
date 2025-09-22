import { useAuth } from "@/context/AuthContext"

const RequirePermission = ({ permissionName, children }) => {
    const { userPermissions } = useAuth();

    if (userPermissions.includes('all')) return children;

    if (!userPermissions.includes(permissionName)) {
        return <div>Access Denied: You don't have permission "{permissionName}"</div>;
    };

    return children;

}

export default RequirePermission;