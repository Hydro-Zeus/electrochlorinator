export const deviceIdHide = (deviceId: string) => {
    if (!deviceId) return "";
    const visibleLength = 5;
    //const hiddenLength = deviceId?.length - visibleLength;
    const hiddenLength = Math.max(0, deviceId.length - visibleLength);

    const hiddenPart = '*'.repeat(hiddenLength);
    const visiblePart = deviceId.slice(-visibleLength);

    return `${hiddenPart}${visiblePart}`;

}